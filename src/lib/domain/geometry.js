const EARTH_RADIUS_KM = 6371;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const FALLBACK_COORD = /** @type {[number, number]} */ ([3.0588, 36.7538]);

/**
 * Validate finite numeric [longitude, latitude] coordinate tuple.
 * @param {any} coord
 * @returns {coord is [number, number]}
 */
function isFiniteCoord(coord) {
	return (
		Array.isArray(coord) &&
		coord.length === 2 &&
		typeof coord[0] === 'number' &&
		typeof coord[1] === 'number' &&
		Number.isFinite(coord[0]) &&
		Number.isFinite(coord[1])
	);
}

/**
 * Compute great-circle Haversine distance in kilometers between two [lng, lat] points.
 * @param {[number, number]} a
 * @param {[number, number]} b
 * @returns {number}
 */
export function haversineKm(a, b) {
	if (!isFiniteCoord(a) || !isFiniteCoord(b)) return 0;
	const [lng1, lat1] = a;
	const [lng2, lat2] = b;
	const dLat = (lat2 - lat1) * DEG_TO_RAD;
	const dLng = (lng2 - lng1) * DEG_TO_RAD;
	const rLat1 = lat1 * DEG_TO_RAD;
	const rLat2 = lat2 * DEG_TO_RAD;

	const sinLat = Math.sin(dLat / 2);
	const sinLng = Math.sin(dLng / 2);
	const h = sinLat * sinLat + Math.cos(rLat1) * Math.cos(rLat2) * sinLng * sinLng;
	return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Compute initial compass bearing in degrees [0, 360) from coordinate a to b ([lng, lat]).
 * @param {[number, number]} a
 * @param {[number, number]} b
 * @returns {number}
 */
export function computeBearingDeg(a, b) {
	if (!isFiniteCoord(a) || !isFiniteCoord(b)) return 0;
	if (a[0] === b[0] && a[1] === b[1]) return 0;

	const lng1 = a[0] * DEG_TO_RAD;
	const lat1 = a[1] * DEG_TO_RAD;
	const lng2 = b[0] * DEG_TO_RAD;
	const lat2 = b[1] * DEG_TO_RAD;
	const dLng = lng2 - lng1;

	const y = Math.sin(dLng) * Math.cos(lat2);
	const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
	const deg = (Math.atan2(y, x) * RAD_TO_DEG + 360) % 360;
	return Number.isFinite(deg) ? deg : 0;
}

/**
 * Filter valid [lng, lat] points from either a raw array or GeoJSON LineString.
 * @param {any} input
 * @returns {[number, number][]}
 */
export function extractLineCoordinates(input) {
	const raw = Array.isArray(input) ? input : input?.coordinates;
	if (!Array.isArray(raw)) return [];
	return raw.filter(isFiniteCoord);
}

/**
 * Measure total distance (km) and cumulative vertex distances along a [lng, lat][] polyline.
 * @param {[number, number][]} coords
 * @returns {{ totalKm: number, cumulative: number[] }}
 */
export function measurePolyline(coords) {
	const clean = extractLineCoordinates(coords);
	if (clean.length === 0) return { totalKm: 0, cumulative: [] };
	if (clean.length === 1) return { totalKm: 0, cumulative: [0] };

	const cumulative = [0];
	let totalKm = 0;
	for (let i = 1; i < clean.length; i++) {
		totalKm += haversineKm(clean[i - 1], clean[i]);
		cumulative.push(totalKm);
	}
	return { totalKm, cumulative };
}

/**
 * Determine coordinate, heading bearing, remaining distance, and normalized progress
 * at a given distance (km) along a GeoJSON LineString coordinate array.
 * Handles endpoints, zero-length, single-point, and invalid geometries safely.
 *
 * @param {[number, number][]} coords
 * @param {number} distanceKm
 * @param {{ totalKm: number, cumulative: number[] }} [preMeasured]
 * @returns {{
 *   coordinates: [number, number],
 *   bearingDeg: number,
 *   distanceKm: number,
 *   totalKm: number,
 *   remainingKm: number,
 *   progress: number
 * }}
 */
export function sampleLineAtDistance(coords, distanceKm, preMeasured) {
	const clean = extractLineCoordinates(coords);
	if (clean.length === 0) {
		return {
			coordinates: [...FALLBACK_COORD],
			bearingDeg: 0,
			distanceKm: 0,
			totalKm: 0,
			remainingKm: 0,
			progress: 0
		};
	}

	if (clean.length === 1) {
		return {
			coordinates: [...clean[0]],
			bearingDeg: 0,
			distanceKm: 0,
			totalKm: 0,
			remainingKm: 0,
			progress: 0
		};
	}

	const { totalKm, cumulative } = preMeasured ?? measurePolyline(clean);
	if (totalKm <= 0) {
		return {
			coordinates: [...clean[0]],
			bearingDeg: 0,
			distanceKm: 0,
			totalKm: 0,
			remainingKm: 0,
			progress: 0
		};
	}

	const safeDistance = Number.isFinite(distanceKm) ? Math.min(totalKm, Math.max(0, distanceKm)) : 0;

	if (safeDistance <= 0) {
		// Look ahead for first non-identical point for initial bearing
		const nextIdx = clean.findIndex(
			(p, i) => i > 0 && (p[0] !== clean[0][0] || p[1] !== clean[0][1])
		);
		const bearingDeg = nextIdx > 0 ? computeBearingDeg(clean[0], clean[nextIdx]) : 0;
		return {
			coordinates: [...clean[0]],
			bearingDeg,
			distanceKm: 0,
			totalKm,
			remainingKm: totalKm,
			progress: 0
		};
	}

	if (safeDistance >= totalKm) {
		const last = clean[clean.length - 1];
		let prevIdx = clean.length - 2;
		while (prevIdx > 0 && clean[prevIdx][0] === last[0] && clean[prevIdx][1] === last[1]) {
			prevIdx--;
		}
		return {
			coordinates: [...last],
			bearingDeg: computeBearingDeg(clean[prevIdx], last),
			distanceKm: totalKm,
			totalKm,
			remainingKm: 0,
			progress: 1
		};
	}

	for (let i = 1; i < cumulative.length; i++) {
		if (cumulative[i] >= safeDistance) {
			const prevDist = cumulative[i - 1];
			const segLen = cumulative[i] - prevDist;
			const ratio = segLen <= 0 ? 0 : (safeDistance - prevDist) / segLen;
			const [lng1, lat1] = clean[i - 1];
			const [lng2, lat2] = clean[i];
			const coordinates = /** @type {[number, number]} */ ([
				lng1 + (lng2 - lng1) * ratio,
				lat1 + (lat2 - lat1) * ratio
			]);
			return {
				coordinates,
				bearingDeg: computeBearingDeg(clean[i - 1], clean[i]),
				distanceKm: safeDistance,
				totalKm,
				remainingKm: Math.max(0, totalKm - safeDistance),
				progress: safeDistance / totalKm
			};
		}
	}

	return {
		coordinates: [...clean[clean.length - 1]],
		bearingDeg: computeBearingDeg(clean[clean.length - 2], clean[clean.length - 1]),
		distanceKm: totalKm,
		totalKm,
		remainingKm: 0,
		progress: 1
	};
}

/**
 * Return coordinate [lng, lat] at normalized progress in [0, 1] along a LineString.
 * @param {[number, number][]} coords
 * @param {number} progress
 * @returns {[number, number]}
 */
export function interpolatePointAlongLine(coords, progress) {
	const clean = extractLineCoordinates(coords);
	if (clean.length === 0) return [...FALLBACK_COORD];
	const clamped = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
	const { totalKm } = measurePolyline(clean);
	return sampleLineAtDistance(clean, totalKm * clamped).coordinates;
}

/**
 * Compute remaining distance along a polyline given travelled km.
 * @param {[number, number][]} coords
 * @param {number} travelledKm
 * @returns {number}
 */
export function computeRemainingDistanceKm(coords, travelledKm) {
	const { totalKm } = measurePolyline(coords);
	if (totalKm <= 0) return 0;
	const safeTravelled = Number.isFinite(travelledKm) ? Math.max(0, travelledKm) : 0;
	return Math.max(0, totalKm - safeTravelled);
}

/**
 * Project a point onto segment [a, b] using local equirectangular tangent approximation.
 * @param {[number, number]} p
 * @param {[number, number]} a
 * @param {[number, number]} b
 * @returns {{ t: number, snap: [number, number], distKm: number }}
 */
function projectPointOnSegment(p, a, b) {
	const cosLat = Math.cos((a[1] + b[1]) * 0.5 * DEG_TO_RAD);
	const ax = a[0] * cosLat;
	const ay = a[1];
	const bx = b[0] * cosLat;
	const by = b[1];
	const px = p[0] * cosLat;
	const py = p[1];

	const abx = bx - ax;
	const aby = by - ay;
	const abLenSq = abx * abx + aby * aby;
	const t =
		abLenSq <= 1e-18 ? 0 : Math.min(1, Math.max(0, ((px - ax) * abx + (py - ay) * aby) / abLenSq));

	const snap = /** @type {[number, number]} */ ([
		a[0] + (b[0] - a[0]) * t,
		a[1] + (b[1] - a[1]) * t
	]);
	return { t, snap, distKm: haversineKm(p, snap) };
}

/**
 * Map ordered route stops onto monotonic cumulative distances (km) along a LineString geometry.
 *
 * @param {[number, number][]} routeCoordinates
 * @param {{ id: string, coordinates: [number, number] }[]} orderedStops
 * @param {{ totalKm: number, cumulative: number[] }} [preMeasured]
 * @returns {{ stopId: string, distanceKm: number, snapCoordinates: [number, number], offsetKm: number }[]}
 */
export function projectStopsOntoLine(routeCoordinates, orderedStops, preMeasured) {
	const clean = extractLineCoordinates(routeCoordinates);
	if (!Array.isArray(orderedStops) || orderedStops.length === 0) return [];
	if (clean.length < 2) {
		return orderedStops.map((stop, idx) => ({
			stopId: stop.id,
			distanceKm: idx === 0 ? 0 : 0,
			snapCoordinates: clean[0] ?? stop.coordinates,
			offsetKm: 0
		}));
	}

	const measured = preMeasured ?? measurePolyline(clean);
	const { cumulative, totalKm } = measured;
	let minSegIdx = 0;
	let minDistanceKm = 0;

	return orderedStops.map((stop, stopIndex) => {
		if (!isFiniteCoord(stop?.coordinates)) {
			const fallbackDist =
				orderedStops.length > 1 ? (stopIndex / (orderedStops.length - 1)) * totalKm : 0;
			return {
				stopId: stop.id,
				distanceKm: Math.max(minDistanceKm, fallbackDist),
				snapCoordinates: sampleLineAtDistance(clean, fallbackDist, measured).coordinates,
				offsetKm: 0
			};
		}

		let bestSeg = minSegIdx;
		let bestProj = projectPointOnSegment(stop.coordinates, clean[minSegIdx], clean[minSegIdx + 1]);
		let bestDistAlong =
			cumulative[minSegIdx] + (cumulative[minSegIdx + 1] - cumulative[minSegIdx]) * bestProj.t;

		for (let i = minSegIdx + 1; i < clean.length - 1; i++) {
			const proj = projectPointOnSegment(stop.coordinates, clean[i], clean[i + 1]);
			const distAlong = cumulative[i] + (cumulative[i + 1] - cumulative[i]) * proj.t;
			if (distAlong + 1e-6 >= minDistanceKm && proj.distKm < bestProj.distKm) {
				bestProj = proj;
				bestSeg = i;
				bestDistAlong = distAlong;
			}
		}

		// Anchor first stop near start and final stop near route end when very close
		if (stopIndex === 0 && bestDistAlong < Math.min(0.25, totalKm * 0.05)) {
			bestDistAlong = 0;
		} else if (
			stopIndex === orderedStops.length - 1 &&
			totalKm - bestDistAlong < Math.min(0.25, totalKm * 0.05)
		) {
			bestDistAlong = totalKm;
		}

		minSegIdx = bestSeg;
		minDistanceKm = Math.max(minDistanceKm, bestDistAlong);

		return {
			stopId: stop.id,
			distanceKm: minDistanceKm,
			snapCoordinates: bestProj.snap,
			offsetKm: bestProj.distKm
		};
	});
}

/**
 * Estimate geometry-accurate stop arrival status and ETAs from remaining route distance and speed.
 * Returns null/unavailable ETA when paused, scheduled, inactive, or zero speed.
 *
 * @param {{
 *   routeCoordinates: [number, number][],
 *   stops: { id: string, coordinates: [number, number] }[],
 *   travelledKm: number,
 *   speedKmh: number,
 *   status: string,
 *   projectedStops?: { stopId: string, distanceKm: number, snapCoordinates: [number, number], offsetKm: number }[]
 * }} params
 * @returns {Record<string, {
 *   stopDistanceKm: number,
 *   remainingKm: number,
 *   passed: boolean,
 *   etaMinutes: number | null,
 *   etaAvailable: boolean
 * }>}
 */
export function estimateRouteStopArrivals({
	routeCoordinates,
	stops,
	travelledKm,
	speedKmh,
	status,
	projectedStops
}) {
	const projected = projectedStops ?? projectStopsOntoLine(routeCoordinates, stops);
	/** @type {Record<string, { stopDistanceKm: number, remainingKm: number, passed: boolean, etaMinutes: number | null, etaAvailable: boolean }>} */
	const result = {};

	const isCompleted = status === 'Completed';
	const isRunning = status === 'Running' && Number.isFinite(speedKmh) && speedKmh > 0;
	const safeTravelled = isCompleted
		? Infinity
		: Number.isFinite(travelledKm)
			? Math.max(0, travelledKm)
			: 0;

	for (const entry of projected) {
		const passed = isCompleted || (safeTravelled > 0 && entry.distanceKm <= safeTravelled + 0.02);
		const remainingKm = isCompleted
			? 0
			: Math.max(0, Number((entry.distanceKm - safeTravelled).toFixed(2)));
		const etaAvailable = isRunning;
		const etaMinutes = !etaAvailable
			? null
			: passed || remainingKm === 0
				? 0
				: Math.max(1, Math.round((remainingKm / speedKmh) * 60));

		result[entry.stopId] = {
			stopDistanceKm: Number(entry.distanceKm.toFixed(2)),
			remainingKm,
			passed,
			etaMinutes,
			etaAvailable
		};
	}

	return result;
}

/**
 * Compute rough ETA minutes for remaining stops along a route (legacy ratio fallback).
 * @param {string[]} stopIds
 * @param {number} progress
 * @param {number} totalMinutes
 * @returns {Record<string, { passed: boolean, etaMinutes: number }>}
 */
export function estimateStopArrivals(stopIds, progress, totalMinutes = 30) {
	/** @type {Record<string, { passed: boolean, etaMinutes: number }>} */
	const result = {};
	if (!stopIds || stopIds.length === 0) return result;
	const lastIndex = Math.max(1, stopIds.length - 1);
	const clamped = Math.min(1, Math.max(0, progress));

	stopIds.forEach((id, idx) => {
		const stopRatio = idx / lastIndex;
		if (stopRatio <= clamped) {
			result[id] = { passed: true, etaMinutes: 0 };
		} else {
			result[id] = {
				passed: false,
				etaMinutes: Math.max(1, Math.round((stopRatio - clamped) * totalMinutes))
			};
		}
	});
	return result;
}

/**
 * Compute bounding box [[minLng, minLat], [maxLng, maxLat]] for MapLibre fitBounds.
 * @param {[number, number][]} coords
 * @returns {[[number, number], [number, number]] | null}
 */
export function computeBounds(coords) {
	const clean = extractLineCoordinates(coords);
	if (clean.length === 0) return null;
	let minLng = Infinity;
	let minLat = Infinity;
	let maxLng = -Infinity;
	let maxLat = -Infinity;

	for (const [lng, lat] of clean) {
		if (lng < minLng) minLng = lng;
		if (lat < minLat) minLat = lat;
		if (lng > maxLng) maxLng = lng;
		if (lat > maxLat) maxLat = lat;
	}
	return [
		[minLng, minLat],
		[maxLng, maxLat]
	];
}
