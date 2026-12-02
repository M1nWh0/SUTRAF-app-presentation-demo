import { describe, expect, it } from 'vitest';
import { createLineString } from '#lib/domain/models.js';
import { createTransportRepository } from '#lib/repositories/transport-repository.js';
import { createTransportService } from './transport-service.js';

function createMemoryStorage() {
	/** @type {Map<string, string>} */
	const map = new Map();
	return /** @type {Storage} */ ({
		get length() {
			return map.size;
		},
		clear() {
			map.clear();
		},
		getItem(key) {
			return map.has(key) ? /** @type {string} */ (map.get(key)) : null;
		},
		key(index) {
			return Array.from(map.keys())[index] ?? null;
		},
		removeItem(key) {
			map.delete(key);
		},
		setItem(key, value) {
			map.set(key, String(value));
		}
	});
}

describe('transportService + local persistence', () => {
	it('persists local edits across repository reloads and resets back to seed', () => {
		const storage = createMemoryStorage();
		const service = createTransportService(createTransportRepository(storage));

		service.saveBus({
			id: 'bus-custom',
			label: 'STF-999',
			model: 'Demo Coach',
			capacity: 50,
			status: 'active',
			notes: 'Test'
		});

		const reloaded = createTransportService(createTransportRepository(storage));
		expect(reloaded.getDataset().buses.some((b) => b.id === 'bus-custom')).toBe(true);

		reloaded.resetToSeed();
		expect(reloaded.getDataset().buses.some((b) => b.id === 'bus-custom')).toBe(false);
	});

	it('manages timestamp-based simulation lifecycle, speed edits, and invalid transitions', () => {
		const storage = createMemoryStorage();
		const service = createTransportService(createTransportRepository(storage));
		const t0 = Date.parse('2026-12-01T10:00:00.000Z');

		service.transitionTripStatus('trip-ic-alg-bej-2', 'Running', t0);
		service.setTripSpeed('trip-ic-alg-bej-2', 90, t0 + 600_000);

		let ds = service.getDataset();
		let trip = ds.trips.find((t) => t.id === 'trip-ic-alg-bej-2');
		expect(trip?.status).toBe('Running');
		expect(trip?.speedKmh).toBe(90);

		// Raw transition from Running -> Scheduled stays blocked by strict lifecycle rules
		expect(() => service.transitionTripStatus('trip-ic-alg-bej-2', 'Scheduled')).toThrow();

		// Pause preserves accumulated elapsed driving ms, and reset returns cleanly to Scheduled
		service.transitionTripStatus('trip-ic-alg-bej-2', 'Paused', t0 + 1_200_000);
		ds = service.getDataset();
		trip = ds.trips.find((t) => t.id === 'trip-ic-alg-bej-2');
		expect(trip?.status).toBe('Paused');
		expect(trip?.startedAt).toBeNull();
		expect(trip?.elapsedBeforeCurrentRunMs).toBeGreaterThan(0);

		service.resetTripSimulation('trip-ic-alg-bej-2', t0 + 1_500_000);
		ds = service.getDataset();
		trip = ds.trips.find((t) => t.id === 'trip-ic-alg-bej-2');
		const pos = ds.vehiclePositions.find((p) => p.tripId === 'trip-ic-alg-bej-2');
		expect(trip?.status).toBe('Scheduled');
		expect(trip?.elapsedBeforeCurrentRunMs).toBe(0);
		expect(pos?.progress).toBe(0);
	});

	it('supports intercity search, passenger intent, and protects referenced stops from deletion', () => {
		const storage = createMemoryStorage();
		const service = createTransportService(createTransportRepository(storage));

		const trips = service.searchIntercityTrips('city-algiers-centre', 'city-bejaia-centre');
		expect(trips.length).toBe(2);

		service.setPassengerIntent('trip-ic-alg-bej-1', 'stop-ic-bouira');
		expect(service.getDataset().passengerIntents[0].boardingStopId).toBe('stop-ic-bouira');

		expect(() => service.deleteStop('stop-alg-audin')).toThrow();

		service.saveStop({
			id: 'stop-temp',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Temp Stop',
			nameAr: 'محطة مؤقتة',
			coordinates: [3.06, 36.75],
			kind: 'urban'
		});
		service.saveUrbanLine({
			id: 'line-temp',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			code: 'T1',
			nameEn: 'Temp Line',
			nameAr: 'خط مؤقت',
			color: '#15803d',
			originLabelEn: 'A',
			originLabelAr: 'أ',
			destinationLabelEn: 'B',
			destinationLabelAr: 'ب',
			descriptionEn: 'Demo',
			descriptionAr: 'تجريبي',
			stopIds: ['stop-alg-audin', 'stop-temp'],
			geometry: createLineString([
				[3.0556, 36.7689],
				[3.06, 36.75]
			]),
			status: 'active'
		});
		expect(
			service.getUrbanLinesForCity('city-algiers-centre').some((l) => l.id === 'line-temp')
		).toBe(true);
		expect(service.validateCurrentDataset().valid).toBe(true);
	});

	it('synchronizes Driver pause, Admin resume/speed, and Passenger derived live coordinates via shared storage', () => {
		const sharedStorage = createMemoryStorage();
		const driverSide = createTransportService(createTransportRepository(sharedStorage));
		const adminSide = createTransportService(createTransportRepository(sharedStorage));
		const passengerSide = createTransportService(createTransportRepository(sharedStorage));

		const t0 = Date.now();
		driverSide.transitionTripStatus('trip-u-s1-a', 'Paused', t0);
		const paused1 = passengerSide
			.getUrbanLineDetails('line-alg-s1', t0 + 10_000)
			?.trips.find((x) => x.trip.id === 'trip-u-s1-a');
		const paused2 = passengerSide
			.getUrbanLineDetails('line-alg-s1', t0 + 120_000)
			?.trips.find((x) => x.trip.id === 'trip-u-s1-a');
		expect(paused1?.snapshot.status).toBe('Paused');
		expect(paused1?.snapshot.etaAvailable).toBe(false);
		expect(paused2?.snapshot.coordinates).toEqual(paused1?.snapshot.coordinates);

		adminSide.transitionTripStatus('trip-u-s1-a', 'Running', t0 + 120_000);
		adminSide.setTripSpeed('trip-u-s1-a', 60, t0 + 120_000);
		const resumedNow = passengerSide
			.getUrbanLineDetails('line-alg-s1', t0 + 120_000)
			?.trips.find((x) => x.trip.id === 'trip-u-s1-a');
		const resumedLater = passengerSide
			.getUrbanLineDetails('line-alg-s1', t0 + 240_000)
			?.trips.find((x) => x.trip.id === 'trip-u-s1-a');
		expect(resumedNow?.snapshot.status).toBe('Running');
		expect(resumedLater?.snapshot.travelledKm).toBeGreaterThan(
			resumedNow?.snapshot.travelledKm ?? 0
		);
	});

	it('keeps deleted seed routes, stops, buses, and drivers deleted across repository reloads until resetToSeed', () => {
		const storage = createMemoryStorage();
		const admin1 = createTransportService(createTransportRepository(storage));

		// Delete a seed urban line + orphaned bus/stop and verify none resurrect on reload
		admin1.deleteUrbanLine('line-orn-o1');
		admin1.deleteBus('bus-201');
		admin1.deleteStop('stop-orn-1nov');

		const reloaded = createTransportService(createTransportRepository(storage)).getDataset();
		expect(reloaded.urbanLines.some((l) => l.id === 'line-orn-o1')).toBe(false);
		expect(reloaded.buses.some((b) => b.id === 'bus-201')).toBe(false);
		expect(reloaded.stops.some((s) => s.id === 'stop-orn-1nov')).toBe(false);
		expect(reloaded.trips.some((t) => t.routeId === 'line-orn-o1')).toBe(false);
		expect(reloaded.drivers.some((d) => d.assignedTripIds.includes('trip-u-o1-a'))).toBe(false);

		// Explicit resetToSeed restores original seed dataset cleanly
		const resetDs = createTransportService(createTransportRepository(storage)).resetToSeed();
		expect(resetDs.urbanLines.some((l) => l.id === 'line-orn-o1')).toBe(true);
		expect(resetDs.buses.some((b) => b.id === 'bus-201')).toBe(true);
		expect(resetDs.stops.some((s) => s.id === 'stop-orn-1nov')).toBe(true);
	});
});
