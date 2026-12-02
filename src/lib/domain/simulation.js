import {
	estimateRouteStopArrivals,
	extractLineCoordinates,
	measurePolyline,
	projectStopsOntoLine,
	sampleLineAtDistance
} from '#lib/domain/geometry.js';

export const DEFAULT_URBAN_SPEED_KMH = 32;
export const DEFAULT_INTERCITY_SPEED_KMH = 80;
export const MIN_SIMULATION_SPEED_KMH = 5;
export const MAX_SIMULATION_SPEED_KMH = 240;

const MS_PER_HOUR = 3_600_000;

/**
 * Resolve default speed (km/h) based on route type.
 * @param {'urban' | 'intercity'} routeType
 * @returns {number}
 */
export function getDefaultSpeedKmh(routeType) {
	return routeType === 'intercity' ? DEFAULT_INTERCITY_SPEED_KMH : DEFAULT_URBAN_SPEED_KMH;
}

/**
 * Clamp speed into safe simulation bounds.
 * @param {number} speedKmh
 * @param {'urban' | 'intercity'} [routeType]
 * @returns {number}
 */
export function normalizeSpeedKmh(speedKmh, routeType = 'urban') {
	const num = Number(speedKmh);
	if (!Number.isFinite(num) || num <= 0) return getDefaultSpeedKmh(routeType);
	return Math.min(MAX_SIMULATION_SPEED_KMH, Math.max(MIN_SIMULATION_SPEED_KMH, Math.round(num)));
}

/**
 * Calculate active + accumulated driving time in milliseconds for a trip at timestamp nowMs.
 * @param {import('#lib/domain/models.js').Trip} trip
 * @param {number} [nowMs]
 * @returns {number}
 */
export function getTripElapsedMs(trip, nowMs = Date.now()) {
	if (!trip) return 0;
	if (trip.status === 'Scheduled' || trip.status === 'Inactive') return 0;

	const beforeMs = Math.max(0, Number(trip.elapsedBeforeCurrentRunMs) || 0);
	if (trip.status === 'Running' && trip.startedAt) {
		const startedMs = Date.parse(trip.startedAt);
		if (Number.isFinite(startedMs)) {
			return beforeMs + Math.max(0, nowMs - startedMs);
		}
	}
	return beforeMs;
}

/**
 * Convert elapsed time (ms) and speed (km/h) to distance travelled (km).
 * @param {number} elapsedMs
 * @param {number} speedKmh
 * @returns {number}
 */
export function calculateDistanceFromElapsedMs(elapsedMs, speedKmh) {
	if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return 0;
	if (!Number.isFinite(speedKmh) || speedKmh <= 0) return 0;
	return (elapsedMs / MS_PER_HOUR) * speedKmh;
}

/**
 * Compute full live position, bearing, progress, stop status, and ETAs for a trip from timestamps.
 * Does not mutate any state or perform I/O.
 *
 * @param {import('#lib/domain/models.js').Trip} trip
 * @param {[number, number][]} routeCoordinates
 * @param {import('#lib/domain/models.js').Stop[]} orderedStops
 * @param {number} [nowMs]
 * @returns {{
 *   tripId: string,
 *   status: import('#lib/domain/models.js').TripStatus,
 *   persistedStatus: import('#lib/domain/models.js').TripStatus,
 *   speedKmh: number,
 *   elapsedMs: number,
 *   travelledKm: number,
 *   totalKm: number,
 *   remainingKm: number,
 *   progress: number,
 *   coordinates: [number, number],
 *   bearingDeg: number,
 *   currentStopIndex: number,
 *   nextStopIndex: number,
 *   etaAvailable: boolean,
 *   etaToDestinationMin: number | null,
 *   stopArrivals: Record<string, {
 *     stopDistanceKm: number,
 *     remainingKm: number,
 *     passed: boolean,
 *     etaMinutes: number | null,
 *     etaAvailable: boolean
 *   }>
 * }}
 */
export function computeTripLiveSnapshot(
	trip,
	routeCoordinates,
	orderedStops = [],
	nowMs = Date.now()
) {
	const cleanCoords = extractLineCoordinates(routeCoordinates);
	const measured = measurePolyline(cleanCoords);
	const { totalKm } = measured;
	const speedKmh = normalizeSpeedKmh(trip?.speedKmh, trip?.routeType);
	const elapsedMs = getTripElapsedMs(trip, nowMs);

	let rawDistanceKm = 0;
	if (trip?.status === 'Completed') {
		rawDistanceKm = totalKm;
	} else if (trip?.status === 'Running' || trip?.status === 'Paused') {
		rawDistanceKm = calculateDistanceFromElapsedMs(elapsedMs, speedKmh);
	}

	const reachedEnd =
		trip?.status === 'Completed' ||
		(trip?.status === 'Running' && totalKm > 0 && rawDistanceKm >= totalKm);
	const travelledKm = reachedEnd ? totalKm : Math.min(totalKm, Math.max(0, rawDistanceKm));

	/** @type {import('#lib/domain/models.js').TripStatus} */
	const effectiveStatus = reachedEnd ? 'Completed' : (trip?.status ?? 'Scheduled');

	const sampled = sampleLineAtDistance(cleanCoords, travelledKm, measured);
	const remainingKm = totalKm <= 0 ? 0 : Math.max(0, totalKm - travelledKm);

	const projectedStops = projectStopsOntoLine(cleanCoords, orderedStops, measured);
	const stopArrivals = estimateRouteStopArrivals({
		routeCoordinates: cleanCoords,
		stops: orderedStops,
		travelledKm,
		speedKmh,
		status: effectiveStatus,
		projectedStops
	});
	let currentStopIndex = 0;
	if (orderedStops.length > 0) {
		if (effectiveStatus === 'Completed') {
			currentStopIndex = orderedStops.length - 1;
		} else if (travelledKm > 0) {
			for (let i = 0; i < projectedStops.length; i++) {
				if (projectedStops[i].distanceKm <= travelledKm + 0.02) {
					currentStopIndex = i;
				}
			}
		}
	}
	const nextStopIndex =
		orderedStops.length > 0 ? Math.min(orderedStops.length - 1, currentStopIndex + 1) : 0;

	const etaAvailable = effectiveStatus === 'Running' && speedKmh > 0;
	const etaToDestinationMin = !etaAvailable
		? null
		: remainingKm <= 0
			? 0
			: Math.max(1, Math.round((remainingKm / speedKmh) * 60));

	return {
		tripId: trip?.id ?? '',
		status: effectiveStatus,
		persistedStatus: trip?.status ?? 'Scheduled',
		speedKmh,
		elapsedMs,
		travelledKm: Number(travelledKm.toFixed(2)),
		totalKm: Number(totalKm.toFixed(2)),
		remainingKm: Number(remainingKm.toFixed(2)),
		progress: sampled.progress,
		coordinates: sampled.coordinates,
		bearingDeg: sampled.bearingDeg,
		currentStopIndex,
		nextStopIndex,
		etaAvailable,
		etaToDestinationMin,
		stopArrivals
	};
}

/**
 * Start or resume a trip simulation cleanly using nowMs.
 * @param {import('#lib/domain/models.js').Trip} trip
 * @param {number} [nowMs]
 */
export function buildRunningSimulationState(trip, nowMs = Date.now()) {
	const nowIso = new Date(nowMs).toISOString();
	const elapsedBeforeCurrentRunMs =
		trip.status === 'Paused' ? Math.max(0, Number(trip.elapsedBeforeCurrentRunMs) || 0) : 0;

	return {
		status: /** @type {const} */ ('Running'),
		speedKmh: normalizeSpeedKmh(trip.speedKmh, trip.routeType),
		startedAt: nowIso,
		elapsedBeforeCurrentRunMs,
		updatedAt: nowIso
	};
}

/**
 * Freeze accumulated driving milliseconds when pausing a running trip.
 * @param {import('#lib/domain/models.js').Trip} trip
 * @param {number} [nowMs]
 * @param {number} [totalRouteKm]
 */
export function buildPausedSimulationState(trip, nowMs = Date.now(), totalRouteKm = Infinity) {
	const nowIso = new Date(nowMs).toISOString();
	const speedKmh = normalizeSpeedKmh(trip.speedKmh, trip.routeType);
	const totalMs =
		Number.isFinite(totalRouteKm) && totalRouteKm > 0
			? Math.round((totalRouteKm / speedKmh) * MS_PER_HOUR)
			: Infinity;
	const elapsed = Math.min(totalMs, getTripElapsedMs(trip, nowMs));

	if (Number.isFinite(totalMs) && elapsed >= totalMs) {
		return {
			status: /** @type {const} */ ('Completed'),
			speedKmh,
			startedAt: null,
			elapsedBeforeCurrentRunMs: totalMs,
			updatedAt: nowIso
		};
	}

	return {
		status: /** @type {const} */ ('Paused'),
		speedKmh,
		startedAt: null,
		elapsedBeforeCurrentRunMs: elapsed,
		updatedAt: nowIso
	};
}

/**
 * Complete a trip at destination endpoint cleanly.
 * @param {import('#lib/domain/models.js').Trip} trip
 * @param {number} [nowMs]
 * @param {number} [totalRouteKm]
 */
export function buildCompletedSimulationState(trip, nowMs = Date.now(), totalRouteKm = 0) {
	const nowIso = new Date(nowMs).toISOString();
	const speedKmh = normalizeSpeedKmh(trip.speedKmh, trip.routeType);
	const fullMs = totalRouteKm > 0 ? Math.round((totalRouteKm / speedKmh) * MS_PER_HOUR) : 0;
	return {
		status: /** @type {const} */ ('Completed'),
		speedKmh,
		startedAt: null,
		elapsedBeforeCurrentRunMs: Math.max(fullMs, getTripElapsedMs(trip, nowMs)),
		updatedAt: nowIso
	};
}

/**
 * Reset a trip back to Scheduled at route origin cleanly.
 * @param {import('#lib/domain/models.js').Trip} trip
 * @param {number} [nowMs]
 */
export function buildResetSimulationState(trip, nowMs = Date.now()) {
	const nowIso = new Date(nowMs).toISOString();
	return {
		status: /** @type {const} */ ('Scheduled'),
		speedKmh: normalizeSpeedKmh(trip.speedKmh, trip.routeType),
		startedAt: null,
		elapsedBeforeCurrentRunMs: 0,
		updatedAt: nowIso
	};
}

/**
 * Update trip speedKmH while rebasing elapsed time so the bus stays at its exact road position
 * without teleporting forward/backward at the instant of change.
 *
 * @param {import('#lib/domain/models.js').Trip} trip
 * @param {number} nextSpeedKmh
 * @param {number} [nowMs]
 * @param {number} [totalRouteKm]
 */
export function buildUpdatedSpeedState(
	trip,
	nextSpeedKmh,
	nowMs = Date.now(),
	totalRouteKm = Infinity
) {
	const nowIso = new Date(nowMs).toISOString();
	const oldSpeed = normalizeSpeedKmh(trip.speedKmh, trip.routeType);
	const safeSpeed = normalizeSpeedKmh(nextSpeedKmh, trip.routeType);
	const elapsedMs = getTripElapsedMs(trip, nowMs);
	const travelledKm = Math.min(totalRouteKm, calculateDistanceFromElapsedMs(elapsedMs, oldSpeed));
	const rebasedElapsedMs =
		trip.status === 'Running' || trip.status === 'Paused'
			? Math.round((travelledKm / safeSpeed) * MS_PER_HOUR)
			: 0;

	return {
		status: trip.status,
		speedKmh: safeSpeed,
		startedAt: trip.status === 'Running' ? nowIso : null,
		elapsedBeforeCurrentRunMs: rebasedElapsedMs,
		updatedAt: nowIso
	};
}

/**
 * Derive initial timestamp fields cleanly from a normalized initial progress ratio [0, 1].
 * Used only for seed fixtures and migrating legacy percentage-based storage.
 *
 * @param {{
 *   status: import('#lib/domain/models.js').TripStatus,
 *   speedKmh: number,
 *   totalKm: number,
 *   progress: number,
 *   nowMs?: number
 * }} params
 */
export function seedTimestampsFromProgress({
	status,
	speedKmh,
	totalKm,
	progress,
	nowMs = Date.now()
}) {
	const clamped = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
	const safeSpeed = Math.max(MIN_SIMULATION_SPEED_KMH, speedKmh || DEFAULT_URBAN_SPEED_KMH);
	const elapsedMs = totalKm > 0 ? Math.round(((totalKm * clamped) / safeSpeed) * MS_PER_HOUR) : 0;
	const nowIso = new Date(nowMs).toISOString();

	if (status === 'Running') {
		return {
			speedKmh: safeSpeed,
			startedAt: new Date(nowMs - elapsedMs).toISOString(),
			elapsedBeforeCurrentRunMs: 0,
			updatedAt: nowIso
		};
	}

	if (status === 'Paused') {
		return {
			speedKmh: safeSpeed,
			startedAt: null,
			elapsedBeforeCurrentRunMs: elapsedMs,
			updatedAt: nowIso
		};
	}

	if (status === 'Completed') {
		return {
			speedKmh: safeSpeed,
			startedAt: null,
			elapsedBeforeCurrentRunMs:
				totalKm > 0 ? Math.round((totalKm / safeSpeed) * MS_PER_HOUR) : elapsedMs,
			updatedAt: nowIso
		};
	}

	return {
		speedKmh: safeSpeed,
		startedAt: null,
		elapsedBeforeCurrentRunMs: 0,
		updatedAt: nowIso
	};
}

/**
 * Format compass heading degrees into localized 8-wind cardinal label.
 * @param {number} bearingDeg
 * @param {'en' | 'ar'} [lang]
 * @returns {string}
 */
export function formatHeadingDirection(bearingDeg, lang = 'en') {
	const en = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
	const ar = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
	const norm = (((Number(bearingDeg) || 0) % 360) + 360) % 360;
	const idx = Math.round(norm / 45) % 8;
	const label = lang === 'ar' ? ar[idx] : en[idx];
	return `${label} (${Math.round(norm)}°)`;
}
