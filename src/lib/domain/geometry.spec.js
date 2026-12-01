import { describe, expect, it } from 'vitest';
import {
	computeBearingDeg,
	computeBounds,
	computeRemainingDistanceKm,
	estimateRouteStopArrivals,
	haversineKm,
	interpolatePointAlongLine,
	measurePolyline,
	projectStopsOntoLine,
	sampleLineAtDistance
} from './geometry.js';

describe('domain geometry helpers', () => {
	it('measures cumulative segment lengths and samples coordinates along full road vertices', () => {
		// Bent L-shaped road path: 0 -> corner (north) -> end (east), NOT straight line between endpoints
		/** @type {[number, number][]} */
		const road = [
			[3.0, 36.7],
			[3.0, 36.79],
			[3.1, 36.79]
		];
		const { totalKm, cumulative } = measurePolyline(road);
		const firstLeg = haversineKm(road[0], road[1]);
		const secondLeg = haversineKm(road[1], road[2]);

		expect(cumulative).toHaveLength(3);
		expect(cumulative[0]).toBe(0);
		expect(cumulative[1]).toBeCloseTo(firstLeg, 6);
		expect(totalKm).toBeCloseTo(firstLeg + secondLeg, 6);

		// At exact firstLeg distance, bus must be at the corner vertex [3.0, 36.79] rather than direct midpoint
		const atCorner = sampleLineAtDistance(road, firstLeg);
		expect(atCorner.coordinates[0]).toBeCloseTo(3.0, 4);
		expect(atCorner.coordinates[1]).toBeCloseTo(36.79, 4);
		expect(atCorner.remainingKm).toBeCloseTo(secondLeg, 4);
		expect(atCorner.bearingDeg).toBeGreaterThanOrEqual(0);
	});

	it('clamps route endpoints and handles invalid or empty geometry safely', () => {
		/** @type {[number, number][]} */
		const line = [
			[3.0, 36.7],
			[3.1, 36.7]
		];
		const start = sampleLineAtDistance(line, -10);
		expect(start.coordinates).toEqual([3.0, 36.7]);
		expect(start.progress).toBe(0);

		const end = sampleLineAtDistance(line, 9999);
		expect(end.coordinates).toEqual([3.1, 36.7]);
		expect(end.progress).toBe(1);
		expect(end.remainingKm).toBe(0);

		expect(interpolatePointAlongLine(line, 0.5)[0]).toBeCloseTo(3.05, 3);
		expect(measurePolyline([]).totalKm).toBe(0);
		expect(sampleLineAtDistance([], 5).totalKm).toBe(0);
		expect(sampleLineAtDistance([[3.05, 36.75]], 5).coordinates).toEqual([3.05, 36.75]);
		expect(computeRemainingDistanceKm(line, 5)).toBeGreaterThan(0);
	});

	it('computes compass bearings accurately along cardinal directions', () => {
		const north = computeBearingDeg([3.0, 36.0], [3.0, 37.0]);
		expect(north).toBeCloseTo(0, 1);

		const east = computeBearingDeg([3.0, 36.0], [4.0, 36.0]);
		expect(east).toBeGreaterThan(88);
		expect(east).toBeLessThan(92);
	});

	it('projects stops onto road distance and computes distance-based ETAs with paused handling', () => {
		/** @type {[number, number][]} */
		const road = [
			[3.0, 36.7],
			[3.05, 36.7],
			[3.15, 36.7]
		];
		const stops = [
			{ id: 's1', coordinates: /** @type {[number, number]} */ ([3.0, 36.7]) },
			{ id: 's2', coordinates: /** @type {[number, number]} */ ([3.05, 36.7]) },
			{ id: 's3', coordinates: /** @type {[number, number]} */ ([3.15, 36.7]) }
		];

		const projected = projectStopsOntoLine(road, stops);
		expect(projected[0].distanceKm).toBe(0);
		expect(projected[1].distanceKm).toBeCloseTo(haversineKm(road[0], road[1]), 2);
		expect(projected[2].distanceKm).toBeCloseTo(measurePolyline(road).totalKm, 2);

		const runningEtas = estimateRouteStopArrivals({
			routeCoordinates: road,
			stops,
			travelledKm: projected[1].distanceKm,
			speedKmh: 30,
			status: 'Running'
		});
		expect(runningEtas.s1.passed).toBe(true);
		expect(runningEtas.s2.passed).toBe(true);
		expect(runningEtas.s3.passed).toBe(false);
		expect(runningEtas.s3.etaAvailable).toBe(true);
		expect(runningEtas.s3.etaMinutes).toBeGreaterThan(0);

		const pausedEtas = estimateRouteStopArrivals({
			routeCoordinates: road,
			stops,
			travelledKm: projected[1].distanceKm,
			speedKmh: 30,
			status: 'Paused'
		});
		expect(pausedEtas.s3.etaAvailable).toBe(false);
		expect(pausedEtas.s3.etaMinutes).toBeNull();
	});

	it('computes geographic bounds correctly', () => {
		expect(
			computeBounds([
				[3.0, 36.7],
				[3.2, 36.8]
			])
		).toEqual([
			[3.0, 36.7],
			[3.2, 36.8]
		]);
		expect(computeBounds([])).toBeNull();
	});
});
