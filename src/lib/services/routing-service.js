import { createLineString } from '#lib/domain/models.js';
import { isValidCoordinates } from '#lib/domain/validation.js';
import { haversineKm, measurePolyline } from '#lib/domain/geometry.js';

export const DEFAULT_OSRM_BASE_URL = 'https://router.project-osrm.org';

/**
 * Resolve configurable OSRM routing base URL.
 * Replace public demo OSRM with a self-hosted endpoint via VITE_OSRM_BASE_URL.
 * @returns {string}
 */
export function getOsrmBaseUrl() {
	const metaEnv = /** @type {Record<string, string | undefined>} */ (import.meta.env ?? {});
	const procEnv =
		typeof process !== 'undefined' && process.env
			? /** @type {Record<string, string | undefined>} */ (process.env)
			: {};
	const raw = metaEnv.VITE_OSRM_BASE_URL || procEnv.VITE_OSRM_BASE_URL || DEFAULT_OSRM_BASE_URL;
	return raw.replace(/\/+$/, '');
}

/**
 * Format GeoJSON [longitude, latitude] waypoints into OSRM's semicolon-separated coordinate string.
 * @param {[number, number][]} waypoints
 * @returns {string}
 */
export function formatOsrmWaypoints(waypoints) {
	if (!Array.isArray(waypoints) || waypoints.length < 2) {
		throw new Error('At least 2 waypoints are required for routing.');
	}
	return waypoints
		.map((pt, idx) => {
			if (!isValidCoordinates(pt)) {
				throw new Error(`Invalid coordinate at waypoint index ${idx}.`);
			}
			return `${pt[0]},${pt[1]}`;
		})
		.join(';');
}

/**
 * Build an OSRM route API request URL requesting full GeoJSON LineString geometry.
 * @param {[number, number][]} waypoints
 * @param {{ baseUrl?: string, profile?: 'driving' }} [options]
 * @returns {string}
 */
export function buildOsrmRouteUrl(waypoints, options = {}) {
	const baseUrl = (options.baseUrl || getOsrmBaseUrl()).replace(/\/+$/, '');
	const profile = options.profile || 'driving';
	const coordPath = formatOsrmWaypoints(waypoints);
	return `${baseUrl}/route/v1/${profile}/${coordPath}?overview=full&geometries=geojson&steps=false`;
}

/**
 * Parse and validate an OSRM Route API JSON response payload.
 * @param {any} payload
 * @returns {{
 *   ok: true,
 *   geometry: import('#lib/domain/models.js').GeoJsonLineString,
 *   distanceKm: number,
 *   durationMin: number,
 *   geometrySource: 'osrm'
 * } | {
 *   ok: false,
 *   error: string,
 *   code: string
 * }}
 */
export function parseOsrmRouteResponse(payload) {
	if (!payload || typeof payload !== 'object') {
		return { ok: false, error: 'Empty or invalid OSRM JSON payload.', code: 'INVALID_PAYLOAD' };
	}

	if (payload.code !== 'Ok') {
		return {
			ok: false,
			error: payload.message || `OSRM returned status ${payload.code || 'Unknown'}.`,
			code: String(payload.code || 'OSRM_ERROR')
		};
	}

	const route = Array.isArray(payload.routes) ? payload.routes[0] : null;
	const coords = route?.geometry?.coordinates;
	if (
		route?.geometry?.type !== 'LineString' ||
		!Array.isArray(coords) ||
		coords.length < 2 ||
		!coords.every(isValidCoordinates)
	) {
		return {
			ok: false,
			error: 'OSRM route did not include a valid GeoJSON LineString geometry.',
			code: 'INVALID_GEOMETRY'
		};
	}

	const rawDistKm =
		typeof route.distance === 'number' && Number.isFinite(route.distance)
			? route.distance / 1000
			: measurePolyline(coords).totalKm;

	const durationMin =
		typeof route.duration === 'number' && Number.isFinite(route.duration)
			? Math.max(1, Math.round(route.duration / 60))
			: Math.max(1, Math.round((rawDistKm / 45) * 60));

	return {
		ok: true,
		geometry: createLineString(coords),
		distanceKm: Number(rawDistKm.toFixed(2)),
		durationMin,
		geometrySource: 'osrm'
	};
}

/**
 * Request a road-following route geometry from OSRM with timeout and graceful failure result.
 * @param {[number, number][]} waypoints
 * @param {{ baseUrl?: string, fetchFn?: typeof fetch, timeoutMs?: number }} [options]
 * @returns {Promise<{
 *   ok: true,
 *   geometry: import('#lib/domain/models.js').GeoJsonLineString,
 *   distanceKm: number,
 *   durationMin: number,
 *   geometrySource: 'osrm'
 * } | {
 *   ok: false,
 *   error: string,
 *   code: string
 * }>}
 */
export async function fetchOsrmRoute(waypoints, options = {}) {
	let url;
	try {
		url = buildOsrmRouteUrl(waypoints, { baseUrl: options.baseUrl });
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Invalid waypoints for routing.',
			code: 'INVALID_WAYPOINTS'
		};
	}

	const fetchImpl = options.fetchFn ?? globalThis.fetch;
	if (typeof fetchImpl !== 'function') {
		return {
			ok: false,
			error: 'Fetch API is unavailable in this environment.',
			code: 'FETCH_UNAVAILABLE'
		};
	}

	const timeoutMs = options.timeoutMs ?? 8000;
	const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
	const timer =
		controller && timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;

	try {
		const response = await fetchImpl(url, {
			method: 'GET',
			headers: { Accept: 'application/json' },
			signal: controller?.signal
		});

		if (!response.ok) {
			return {
				ok: false,
				error: `Routing service responded with HTTP ${response.status}.`,
				code: `HTTP_${response.status}`
			};
		}

		const json = await response.json();
		return parseOsrmRouteResponse(json);
	} catch (err) {
		const isAbort = err instanceof Error && err.name === 'AbortError';
		return {
			ok: false,
			error: isAbort
				? 'Routing request timed out.'
				: err instanceof Error
					? err.message
					: 'Network error while querying OSRM routing service.',
			code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR'
		};
	} finally {
		if (timer) clearTimeout(timer);
	}
}

/**
 * Build a clean schematic fallback LineString directly from waypoints without mislabeling as OSRM.
 * @param {[number, number][]} waypoints
 * @returns {{
 *   geometry: import('#lib/domain/models.js').GeoJsonLineString,
 *   distanceKm: number,
 *   geometrySource: 'schematic'
 * }}
 */
export function buildSchematicRouteFallback(waypoints) {
	const valid = Array.isArray(waypoints) ? waypoints.filter(isValidCoordinates) : [];
	const distanceKm = Number(measurePolyline(valid).totalKm.toFixed(2));
	return {
		geometry: createLineString(valid),
		distanceKm,
		geometrySource: 'schematic'
	};
}

/**
 * Combine ordered stop coordinates with optional intermediate shaping points
 * by inserting each shaping point into the stop-to-stop segment minimizing detour.
 * Preserves ordered stops strictly while letting Admin place intermediate highway bends.
 *
 * @param {[number, number][]} stopCoordinates
 * @param {[number, number][]} [shapingPoints]
 * @returns {[number, number][]}
 */
export function buildWaypointsWithShaping(stopCoordinates, shapingPoints = []) {
	const stops = Array.isArray(stopCoordinates) ? stopCoordinates.filter(isValidCoordinates) : [];
	const shaping = Array.isArray(shapingPoints) ? shapingPoints.filter(isValidCoordinates) : [];
	if (stops.length < 2 || shaping.length === 0) return stops.map((pt) => [...pt]);

	/** @type {[number, number][]} */
	const chain = stops.map((pt) => [pt[0], pt[1]]);
	for (const pt of shaping) {
		let bestIdx = chain.length - 1;
		let bestDelta = Infinity;
		for (let i = 0; i < chain.length - 1; i++) {
			const detour =
				haversineKm(chain[i], pt) +
				haversineKm(pt, chain[i + 1]) -
				haversineKm(chain[i], chain[i + 1]);
			if (detour < bestDelta) {
				bestDelta = detour;
				bestIdx = i + 1;
			}
		}
		chain.splice(bestIdx, 0, [pt[0], pt[1]]);
	}
	return chain;
}
