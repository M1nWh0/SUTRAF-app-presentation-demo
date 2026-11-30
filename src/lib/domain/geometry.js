/**
 * Geometry, distance, coordinate interpolation, and simulated ETA helpers.
 * All coordinates are GeoJSON [longitude, latitude].
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Haversine distance in kilometers between two [lng, lat] points.
 * @param {[number, number]} a
 * @param {[number, number]} b
 * @returns {number}
 */
export function haversineKm(a, b) {
	const toRad = (deg) => (deg * Math.PI) / 180;
	const dLat = toRad(b[1] - a[1]);
	const dLng = toRad(b[0] - a[0]);
	const lat1 = toRad(a[1]);
	const lat2 = toRad(b[1]);
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
	return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * Compute cumulative segment lengths for a polyline.
 * @param {[number, number][]} coords
 * @returns {{ totalKm: number, cumulative: number[] }}
 */
export function measurePolyline(coords) {
	if (!Array.isArray(coords) || coords.length === 0) {
		return { totalKm: 0, cumulative: [] };
	}
	const cumulative = [0];
	let totalKm = 0;
	for (let i = 1; i < coords.length; i++) {
		totalKm += haversineKm(coords[i - 1], coords[i]);
		cumulative.push(totalKm);
	}
	return { totalKm, cumulative };
}

/**
 * Interpolate a [lng, lat] point along a GeoJSON polyline given progress in [0, 1].
 * @param {[number, number][]} coords
 * @param {number} progress
 * @returns {[number, number]}
 */
export function interpolatePointAlongLine(coords, progress) {
	if (!Array.isArray(coords) || coords.length === 0) return [3.0588, 36.7538];
	if (coords.length === 1) return coords[0];
	const clamped = Math.max(0, Math.min(1, progress));
	if (clamped === 0) return coords[0];
	if (clamped === 1) return coords[coords.length - 1];

	const { totalKm, cumulative } = measurePolyline(coords);
	if (totalKm <= 0) return coords[0];

	const target = clamped * totalKm;
	for (let i = 1; i < coords.length; i++) {
		const startDist = cumulative[i - 1];
		const endDist = cumulative[i];
		if (target <= endDist || i === coords.length - 1) {
			const span = endDist - startDist;
			const localT = span > 0 ? (target - startDist) / span : 0;
			const [x1, y1] = coords[i - 1];
			const [x2, y2] = coords[i];
			return [
				Number((x1 + (x2 - x1) * localT).toFixed(5)),
				Number((y1 + (y2 - y1) * localT).toFixed(5))
			];
		}
	}
	return coords[coords.length - 1];
}

/**
 * Estimate stop arrival minutes from a simulated trip progress [0..1].
 * Assumes ordered stops evenly or proportionally distributed along the route.
 * @param {string[]} stopIds
 * @param {number} progress
 * @param {number} totalDurationMin
 * @returns {Record<string, { etaMinutes: number, passed: boolean, stopIndex: number }>}
 */
export function estimateStopArrivals(stopIds, progress, totalDurationMin = 30) {
	const result =
		/** @type {Record<string, { etaMinutes: number, passed: boolean, stopIndex: number }>} */ ({});
	const count = stopIds.length;
	if (count === 0) return result;
	const denom = Math.max(1, count - 1);
	for (let i = 0; i < count; i++) {
		const stopProgress = i / denom;
		const delta = stopProgress - progress;
		const passed = delta < -0.02;
		const etaMinutes = passed ? 0 : Math.max(1, Math.round(delta * totalDurationMin));
		result[stopIds[i]] = { etaMinutes, passed, stopIndex: i };
	}
	return result;
}

/**
 * Compute bounding box [[minLng, minLat], [maxLng, maxLat]] for a set of coordinates.
 * @param {[number, number][]} coords
 * @returns {[[number, number], [number, number]] | null}
 */
export function computeBounds(coords) {
	if (!Array.isArray(coords) || coords.length === 0) return null;
	let minLng = Infinity;
	let minLat = Infinity;
	let maxLng = -Infinity;
	let maxLat = -Infinity;
	for (const [lng, lat] of coords) {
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
