import { describe, expect, it } from 'vitest';
import { createLineString } from '#lib/domain/models.js';
import { validateTransportDataset } from '#lib/domain/validation.js';
import { createSeedDataset } from '#lib/data/seed.js';
import { DATASET_STORAGE_KEY, loadDataset } from './persistence.js';
import { migrateTransportDataset } from './migration.js';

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

describe('sutraf.dataset.v1 migration and localStorage compatibility', () => {
	it('migrates legacy 7-wilaya percentage-based storage safely without duplicates or data loss', () => {
		const t0 = Date.parse('2026-12-01T12:00:00.000Z');
		const seed = createSeedDataset(t0);

		const legacyPayload = {
			version: 1,
			wilayas: [{ id: 'wilaya-16', code: '16', nameEn: 'Algiers', nameAr: 'الجزائر' }],
			cities: [
				{
					id: 'city-algiers-centre',
					wilayaId: 'wilaya-16',
					nameEn: 'Algiers Centre',
					nameAr: 'الجزائر الوسطى',
					coordinates: [3.0588, 36.7538]
				}
			],
			stops: seed.stops.slice(0, 6),
			urbanLines: [
				{
					id: 'line-alg-s1',
					cityId: 'city-algiers-centre',
					wilayaId: 'wilaya-16',
					code: 'S1',
					nameEn: 'Audin — Kharrouba Express',
					nameAr: 'أودان — خروبة السريع',
					color: '#15803d',
					originLabelEn: 'Place Audin',
					originLabelAr: 'ساحة أودان',
					destinationLabelEn: 'Kharrouba Terminal',
					destinationLabelAr: 'محطة خروبة',
					descriptionEn: 'Old legacy straight line',
					descriptionAr: 'مسار قديم',
					stopIds: ['stop-alg-audin', 'stop-alg-kharrouba'],
					geometry: createLineString([
						[3.0556, 36.7689],
						[3.1292, 36.7376]
					]),
					status: 'active'
				},
				{
					id: 'line-custom-admin',
					cityId: 'city-algiers-centre',
					wilayaId: 'wilaya-16',
					code: 'X9',
					nameEn: 'Custom User Line',
					nameAr: 'خط مخصص',
					color: '#9333ea',
					originLabelEn: 'A',
					originLabelAr: 'أ',
					destinationLabelEn: 'B',
					destinationLabelAr: 'ب',
					descriptionEn: 'User edited route',
					descriptionAr: 'مسار المستخدم',
					stopIds: ['stop-alg-audin', 'stop-alg-kharrouba'],
					geometry: createLineString([
						[3.0556, 36.7689],
						[3.1292, 36.7376]
					]),
					status: 'active'
				}
			],
			intercityRoutes: [],
			buses: [seed.buses[0]],
			drivers: [seed.drivers[0]],
			trips: [
				{
					id: 'trip-legacy-running',
					routeType: 'urban',
					routeId: 'line-alg-s1',
					busId: seed.buses[0].id,
					driverId: seed.drivers[0].id,
					operatorName: 'Legacy Demo',
					departureTime: '08:00',
					stopTimes: [],
					availableSeats: 20,
					status: 'Running'
				},
				{
					id: 'trip-legacy-paused',
					routeType: 'urban',
					routeId: 'line-custom-admin',
					busId: seed.buses[0].id,
					driverId: seed.drivers[0].id,
					operatorName: 'Custom Demo',
					departureTime: '09:00',
					stopTimes: [],
					availableSeats: 15,
					status: 'Paused'
				}
			],
			vehiclePositions: [
				{
					tripId: 'trip-legacy-running',
					coordinates: [3.08, 36.75],
					progress: 0.5,
					currentStopIndex: 0,
					updatedAt: '2026-11-30T08:00:00.000Z',
					isSimulated: true
				},
				{
					tripId: 'trip-legacy-paused',
					coordinates: [3.08, 36.75],
					progress: 0.4,
					currentStopIndex: 0,
					updatedAt: '2026-11-30T08:00:00.000Z',
					isSimulated: true
				}
			],
			passengerIntents: [
				{
					tripId: 'trip-legacy-running',
					boardingStopId: 'stop-alg-audin',
					localStatus: 'waiting',
					updatedAt: '2026-11-30T08:00:00.000Z'
				}
			]
		};

		const migrated = migrateTransportDataset(legacyPayload, seed, t0);

		// Expanded all 69 wilayas without duplicate wilaya-16 or city-algiers-centre
		expect(migrated.wilayas).toHaveLength(69);
		expect(migrated.wilayas.filter((w) => w.id === 'wilaya-16')).toHaveLength(1);
		expect(migrated.cities.filter((c) => c.id === 'city-algiers-centre')).toHaveLength(1);

		// Preserves user-created route and backfills geometrySource
		const customLine = migrated.urbanLines.find((l) => l.id === 'line-custom-admin');
		expect(customLine).toBeDefined();
		expect(customLine?.geometrySource).toBe('schematic');

		// Upgrades unedited seed OSRM route cleanly
		const s1 = migrated.urbanLines.find((l) => l.id === 'line-alg-s1');
		expect(s1?.geometrySource).toBe('osrm');
		expect(s1?.geometry.coordinates.length).toBeGreaterThan(50);

		// Migrated timestamps cleanly for both Running and Paused legacy trips
		const runningTrip = migrated.trips.find((t) => t.id === 'trip-legacy-running');
		expect(runningTrip?.speedKmh).toBeGreaterThan(0);
		expect(runningTrip?.startedAt).toBeTruthy();

		const pausedTrip = migrated.trips.find((t) => t.id === 'trip-legacy-paused');
		expect(pausedTrip?.startedAt).toBeNull();
		expect(pausedTrip?.elapsedBeforeCurrentRunMs).toBeGreaterThan(0);

		// Preserves passenger intents
		expect(migrated.passengerIntents).toHaveLength(1);

		// Referentially valid migrated dataset upgraded cleanly to v2
		expect(migrated.version).toBe(2);
		const check = validateTransportDataset(migrated);
		expect(check.errors).toEqual([]);
		expect(check.valid).toBe(true);
	});

	it('respects deletedSeedIds during v1 upgrade and preserves deletions after v2 migration', () => {
		const storage = createMemoryStorage();
		const seed = createSeedDataset();
		storage.setItem(
			DATASET_STORAGE_KEY,
			JSON.stringify({
				version: 1,
				deletedSeedIds: ['line-bez-b1', 'bus-201'],
				wilayas: seed.wilayas.slice(0, 2),
				cities: seed.cities.slice(0, 4),
				stops: seed.stops,
				urbanLines: seed.urbanLines.filter((l) => l.id !== 'line-bez-b1'),
				intercityRoutes: seed.intercityRoutes,
				buses: seed.buses.filter((b) => b.id !== 'bus-201'),
				drivers: seed.drivers,
				trips: seed.trips.filter((t) => t.busId !== 'bus-201' && t.routeId !== 'line-bez-b1')
			})
		);

		const migrated = loadDataset(storage);
		expect(migrated.version).toBe(2);
		expect(migrated.urbanLines.some((l) => l.id === 'line-bez-b1')).toBe(false);
		expect(migrated.buses.some((b) => b.id === 'bus-201')).toBe(false);

		// Subsequent reload must not resurrect any deleted seed entity
		const secondReload = loadDataset(storage);
		expect(secondReload.urbanLines.some((l) => l.id === 'line-bez-b1')).toBe(false);
		expect(secondReload.buses.some((b) => b.id === 'bus-201')).toBe(false);
	});

	it('normalizes malformed stored routes without throwing when stopIds or geometry are missing', () => {
		const storage = createMemoryStorage();
		storage.setItem(
			DATASET_STORAGE_KEY,
			JSON.stringify({
				version: 2,
				wilayas: [],
				cities: [],
				stops: [],
				urbanLines: [{ id: 'broken-route', code: 'X1', nameEn: 'Broken Route', status: 'active' }],
				intercityRoutes: [],
				buses: [],
				drivers: [],
				trips: []
			})
		);
		const loaded = loadDataset(storage);
		const broken = loaded.urbanLines.find((l) => l.id === 'broken-route');
		expect(Array.isArray(broken?.stopIds)).toBe(true);
		expect(broken?.geometry.coordinates.length).toBeGreaterThanOrEqual(2);
	});

	it('initializes once in localStorage on empty storage and handles corrupted JSON safely', () => {
		const storage = createMemoryStorage();
		const firstLoad = loadDataset(storage);
		expect(storage.getItem(DATASET_STORAGE_KEY)).toBeTruthy();
		expect(firstLoad.wilayas).toHaveLength(69);

		storage.setItem(DATASET_STORAGE_KEY, '{not-valid-json');
		const recovered = loadDataset(storage);
		expect(recovered.wilayas).toHaveLength(69);
		expect(validateTransportDataset(recovered).valid).toBe(true);
	});
});
