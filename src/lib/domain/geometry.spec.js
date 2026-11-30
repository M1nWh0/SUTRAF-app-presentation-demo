import { describe, expect, it } from 'vitest';
import {
	computeBounds,
	estimateStopArrivals,
	haversineKm,
	interpolatePointAlongLine
} from './geometry.js';

describe('domain geometry helpers', () => {
	it('interpolates start, midpoint, and end along a LineString', () => {
		/** @type {[number, number][]} */
		const line = [
			[3.0, 36.7],
			[3.1, 36.7]
		];
		expect(interpolatePointAlongLine(line, 0)).toEqual([3.0, 36.7]);
		expect(interpolatePointAlongLine(line, 1)).toEqual([3.1, 36.7]);
		const mid = interpolatePointAlongLine(line, 0.5);
		expect(mid[0]).toBeCloseTo(3.05, 3);
		expect(mid[1]).toBeCloseTo(36.7, 3);
	});

	it('calculates positive distance between Algiers and Oran', () => {
		const km = haversineKm([3.0588, 36.7538], [-0.6331, 35.6971]);
		expect(km).toBeGreaterThan(330);
		expect(km).toBeLessThan(380);
	});

	it('estimates stop ETAs and computes bounds', () => {
		const etas = estimateStopArrivals(['s1', 's2', 's3'], 0.5, 20);
		expect(etas.s1.passed).toBe(true);
		expect(etas.s3.passed).toBe(false);
		expect(etas.s3.etaMinutes).toBe(10);

		expect(
			computeBounds([
				[3.0, 36.7],
				[3.2, 36.8]
			])
		).toEqual([
			[3.0, 36.7],
			[3.2, 36.8]
		]);
	});
});
