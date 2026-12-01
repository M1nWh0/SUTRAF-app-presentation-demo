import { describe, expect, it } from 'vitest';
import {
	buildPausedSimulationState,
	buildResetSimulationState,
	buildRunningSimulationState,
	buildUpdatedSpeedState,
	computeTripLiveSnapshot
} from './simulation.js';
import { measurePolyline } from './geometry.js';

/** @type {[number, number][]} */
const ROAD_COORDS = [
	[3.0, 36.7],
	[3.0, 36.79],
	[3.2, 36.79]
];

/** @type {import('./models.js').Stop[]} */
const STOPS = [
	{
		id: 'stop-a',
		cityId: 'city-algiers-centre',
		wilayaId: 'wilaya-16',
		nameEn: 'Stop A',
		nameAr: 'محطة أ',
		coordinates: [3.0, 36.7],
		kind: 'urban'
	},
	{
		id: 'stop-b',
		cityId: 'city-algiers-centre',
		wilayaId: 'wilaya-16',
		nameEn: 'Stop B',
		nameAr: 'محطة ب',
		coordinates: [3.0, 36.79],
		kind: 'urban'
	},
	{
		id: 'stop-c',
		cityId: 'city-algiers-centre',
		wilayaId: 'wilaya-16',
		nameEn: 'Stop C',
		nameAr: 'محطة ج',
		coordinates: [3.2, 36.79],
		kind: 'urban'
	}
];

/** @returns {import('./models.js').Trip} */
function makeBaseTrip() {
	return {
		id: 'trip-test',
		routeType: /** @type {const} */ ('urban'),
		routeId: 'line-test',
		busId: 'bus-1',
		driverId: 'drv-1',
		operatorName: 'Demo',
		departureTime: '08:00',
		stopTimes: [],
		availableSeats: 30,
		status: /** @type {const} */ ('Scheduled'),
		speedKmh: 30,
		startedAt: null,
		elapsedBeforeCurrentRunMs: 0,
		updatedAt: '2026-12-01T08:00:00.000Z'
	};
}

describe('timestamp-based vehicle simulation', () => {
	it('advances distance and follows intermediate road geometry automatically over time', () => {
		const t0 = Date.parse('2026-12-01T08:00:00.000Z');
		const totalKm = measurePolyline(ROAD_COORDS).totalKm;
		let trip = makeBaseTrip();

		// Scheduled: stationary at origin, ETAs unavailable
		const scheduledSnap = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, t0);
		expect(scheduledSnap.travelledKm).toBe(0);
		expect(scheduledSnap.progress).toBe(0);
		expect(scheduledSnap.coordinates).toEqual(ROAD_COORDS[0]);
		expect(scheduledSnap.etaAvailable).toBe(false);

		// Start at t0 with speed 30 km/h
		trip = { ...trip, ...buildRunningSimulationState(trip, t0) };

		// After 10 minutes = 5.0 km travelled at 30 km/h
		const t10 = t0 + 10 * 60 * 1000;
		const snap10 = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, t10);
		expect(snap10.status).toBe('Running');
		expect(snap10.travelledKm).toBeCloseTo(5.0, 2);
		expect(snap10.etaAvailable).toBe(true);
		// Must stay heading north along leg 0 ([3.0, lat]) before reaching corner vertex at ~10km!
		expect(snap10.coordinates[0]).toBeCloseTo(3.0, 4);
		expect(snap10.coordinates[1]).toBeGreaterThan(36.73);
		expect(snap10.coordinates[1]).toBeLessThan(36.77);

		// Pause at t10, then inspect 30 minutes later: position remains frozen!
		trip = { ...trip, ...buildPausedSimulationState(trip, t10, totalKm) };
		const t40 = t0 + 40 * 60 * 1000;
		const pausedSnap = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, t40);
		expect(pausedSnap.status).toBe('Paused');
		expect(pausedSnap.travelledKm).toBeCloseTo(5.0, 2);
		expect(pausedSnap.etaAvailable).toBe(false);
		expect(pausedSnap.etaToDestinationMin).toBeNull();

		// Resume at t40 and advance 10 more minutes (now 10.0 km total -> near corner vertex Stop B)
		trip = { ...trip, ...buildRunningSimulationState(trip, t40) };
		const t50 = t40 + 10 * 60 * 1000;
		const resumedSnap = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, t50);
		expect(resumedSnap.status).toBe('Running');
		expect(resumedSnap.travelledKm).toBeCloseTo(10.0, 2);

		// Reset returns cleanly to Scheduled at origin
		trip = { ...trip, ...buildResetSimulationState(trip, t50) };
		const resetSnap = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, t50 + 60_000);
		expect(resetSnap.status).toBe('Scheduled');
		expect(resetSnap.travelledKm).toBe(0);
		expect(resetSnap.coordinates).toEqual(ROAD_COORDS[0]);
	});

	it('adjusts speed without teleporting and marks Completed cleanly at route end', () => {
		const t0 = Date.parse('2026-12-01T09:00:00.000Z');
		const totalKm = measurePolyline(ROAD_COORDS).totalKm;
		let trip = makeBaseTrip();
		trip = { ...trip, ...buildRunningSimulationState(trip, t0) };

		// Run 10 min at 30 km/h -> 5.0 km
		const t10 = t0 + 10 * 60 * 1000;
		const beforeChange = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, t10);
		trip = { ...trip, ...buildUpdatedSpeedState(trip, 60, t10, totalKm) };
		const rightAfterChange = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, t10);

		expect(rightAfterChange.travelledKm).toBeCloseTo(beforeChange.travelledKm, 2);
		expect(rightAfterChange.coordinates[0]).toBeCloseTo(beforeChange.coordinates[0], 4);
		expect(rightAfterChange.coordinates[1]).toBeCloseTo(beforeChange.coordinates[1], 4);
		expect(rightAfterChange.speedKmh).toBe(60);

		// 5 more minutes at 60 km/h = +5.0 km -> 10.0 km total
		const t15 = t10 + 5 * 60 * 1000;
		const after5MinFast = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, t15);
		expect(after5MinFast.travelledKm).toBeCloseTo(10.0, 2);

		// Far in future -> clamps cleanly at endpoint and reports Completed
		const tFuture = t0 + 5 * 3_600_000;
		const endSnap = computeTripLiveSnapshot(trip, ROAD_COORDS, STOPS, tFuture);
		expect(endSnap.status).toBe('Completed');
		expect(endSnap.progress).toBe(1);
		expect(endSnap.remainingKm).toBe(0);
		expect(endSnap.coordinates).toEqual(ROAD_COORDS[ROAD_COORDS.length - 1]);
	});
});
