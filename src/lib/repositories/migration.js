import { measurePolyline } from '#lib/domain/geometry.js';
import {
	computeTripLiveSnapshot,
	getDefaultSpeedKmh,
	seedTimestampsFromProgress
} from '#lib/domain/simulation.js';

/**
 * Merge seed items into existing stored items by id without creating duplicates.
 * When preferSeed is true, canonical seed fields override matched IDs (used for administrative wilayas/cities).
 * @template {{ id: string }} T
 * @param {any[]} existing
 * @param {T[]} seedItems
 * @param {boolean} [preferSeed]
 * @returns {T[]}
 */
function mergeById(existing, seedItems, preferSeed = false) {
	const safeExisting = Array.isArray(existing) ? existing.filter((x) => x && x.id) : [];
	if (preferSeed) {
		const map = new Map();
		for (const item of safeExisting) {
			map.set(item.id, item);
		}
		// Seed order first for canonical sorting (e.g. wilayas 01-69), while preserving extra user entries
		/** @type {T[]} */
		const merged = [];
		const seen = new Set();
		for (const seedItem of seedItems) {
			merged.push(seedItem);
			seen.add(seedItem.id);
		}
		for (const item of safeExisting) {
			if (!seen.has(item.id)) {
				merged.push(item);
				seen.add(item.id);
			}
		}
		return merged;
	}

	/** @type {T[]} */
	const result = [...safeExisting];
	const existingIds = new Set(safeExisting.map((x) => x.id));
	for (const seedItem of seedItems) {
		if (!existingIds.has(seedItem.id)) {
			result.push(seedItem);
			existingIds.add(seedItem.id);
		}
	}
	return result;
}

/**
 * Normalize or upgrade a stored urban line / intercity route without overwriting custom edits.
 * @template {{ id: string, geometry?: any, geometrySource?: string, shapingPoints?: any[] }} T
 * @param {any[]} storedRoutes
 * @param {T[]} seedRoutes
 * @returns {T[]}
 */
function migrateRoutes(storedRoutes, seedRoutes) {
	const safeStored = Array.isArray(storedRoutes) ? storedRoutes.filter((r) => r && r.id) : [];
	const seedMap = new Map(seedRoutes.map((r) => [r.id, r]));
	const seen = new Set();

	const migrated = safeStored.map((route) => {
		seen.add(route.id);
		const seedRoute = seedMap.get(route.id);
		const hasExplicitSource =
			route.geometrySource === 'osrm' ||
			route.geometrySource === 'manual' ||
			route.geometrySource === 'schematic';

		// Upgrade unedited pre-OSRM seed routes that now ship precomputed OSRM road geometry
		const shouldUpgradeSeedOsrm =
			!hasExplicitSource &&
			seedRoute?.geometrySource === 'osrm' &&
			(route.geometry?.coordinates?.length ?? 0) < 25;

		return {
			...route,
			geometry: shouldUpgradeSeedOsrm ? seedRoute.geometry : route.geometry,
			geometrySource: shouldUpgradeSeedOsrm
				? 'osrm'
				: hasExplicitSource
					? route.geometrySource
					: seedRoute?.geometrySource || 'schematic',
			shapingPoints: Array.isArray(route.shapingPoints) ? route.shapingPoints : []
		};
	});

	for (const seedRoute of seedRoutes) {
		if (!seen.has(seedRoute.id)) {
			migrated.push(seedRoute);
		}
	}
	return migrated;
}

/**
 * Safely migrate a persisted sutraf.dataset.v1 object to the latest client schema.
 * - Expands to all 69 wilayas & cities without losing custom records
 * - Backfills geometrySource & shapingPoints and upgrades unmodified priority OSRM routes
 * - Migrates legacy percentage-progress trips to timestamp-based simulation state
 * - Avoids duplicate IDs and preserves passengerIntents and user-created entities
 *
 * @param {any} parsed
 * @param {import('#lib/domain/models.js').TransportDataset} seed
 * @param {number} [nowMs]
 * @returns {import('#lib/domain/models.js').TransportDataset}
 */
export function migrateTransportDataset(parsed, seed, nowMs = Date.now()) {
	if (!parsed || typeof parsed !== 'object') return seed;

	const wilayas = mergeById(parsed.wilayas, seed.wilayas, true);
	const cities = mergeById(parsed.cities, seed.cities, true);
	const stops = mergeById(parsed.stops, seed.stops, false);
	const urbanLines = migrateRoutes(parsed.urbanLines, seed.urbanLines);
	const intercityRoutes = migrateRoutes(parsed.intercityRoutes, seed.intercityRoutes);
	const buses = mergeById(parsed.buses, seed.buses, false);

	const rawDrivers = Array.isArray(parsed.drivers) ? parsed.drivers : seed.drivers;
	const rawTrips = Array.isArray(parsed.trips) ? parsed.trips : seed.trips;
	const rawPositions = Array.isArray(parsed.vehiclePositions) ? parsed.vehiclePositions : [];
	const posByTripId = new Map(rawPositions.filter((p) => p?.tripId).map((p) => [p.tripId, p]));

	const stopMap = new Map(stops.map((s) => [s.id, s]));
	const urbanMap = new Map(urbanLines.map((l) => [l.id, l]));
	const intercityMap = new Map(intercityRoutes.map((r) => [r.id, r]));

	const migratedTrips = rawTrips
		.filter((t) => t && t.id)
		.map((trip) => {
			const hasTimestampModel =
				typeof trip.speedKmh === 'number' &&
				Number.isFinite(trip.speedKmh) &&
				trip.speedKmh > 0 &&
				typeof trip.elapsedBeforeCurrentRunMs === 'number' &&
				Number.isFinite(trip.elapsedBeforeCurrentRunMs) &&
				trip.elapsedBeforeCurrentRunMs >= 0 &&
				'startedAt' in trip &&
				typeof trip.updatedAt === 'string';

			if (hasTimestampModel) {
				if (
					trip.status === 'Running' &&
					(!trip.startedAt || Number.isNaN(Date.parse(trip.startedAt)))
				) {
					return {
						...trip,
						startedAt: new Date(nowMs).toISOString(),
						updatedAt: new Date(nowMs).toISOString()
					};
				}
				return trip;
			}

			const route =
				trip.routeType === 'urban' ? urbanMap.get(trip.routeId) : intercityMap.get(trip.routeId);
			const coords = route?.geometry?.coordinates ?? [];
			const { totalKm } = measurePolyline(coords);
			const legacyProgress = Number(posByTripId.get(trip.id)?.progress ?? 0);
			const speedKmh =
				typeof trip.speedKmh === 'number' && Number.isFinite(trip.speedKmh) && trip.speedKmh > 0
					? trip.speedKmh
					: getDefaultSpeedKmh(trip.routeType === 'intercity' ? 'intercity' : 'urban');

			const sim = seedTimestampsFromProgress({
				status: trip.status ?? 'Scheduled',
				speedKmh,
				totalKm,
				progress: legacyProgress,
				nowMs
			});

			return {
				...trip,
				...sim
			};
		});

	// Append brand-new regional demo trips only when migrating from legacy datasets without them?
	// Keep user's existing trips authoritative so deleted demo trips aren't resurrected,
	// EXCEPT ensure drivers' assignedTripIds stay consistent with existing trips.
	const tripById = new Map(migratedTrips.map((t) => [t.id, t]));
	const drivers = mergeById(rawDrivers, seed.drivers, false).map((d) => ({
		...d,
		assignedTripIds: Array.from(
			new Set([
				...(Array.isArray(d.assignedTripIds)
					? d.assignedTripIds.filter((id) => tripById.has(id))
					: []),
				...migratedTrips.filter((t) => t.driverId === d.id).map((t) => t.id)
			])
		)
	}));

	const nowIso = new Date(nowMs).toISOString();
	const vehiclePositions = migratedTrips.map((trip) => {
		const route =
			trip.routeType === 'urban' ? urbanMap.get(trip.routeId) : intercityMap.get(trip.routeId);
		const orderedStops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
			(route?.stopIds ?? []).map((id) => stopMap.get(id)).filter(Boolean)
		);
		const snap = computeTripLiveSnapshot(
			trip,
			route?.geometry?.coordinates ?? [],
			orderedStops,
			nowMs
		);
		const prev = posByTripId.get(trip.id);
		return {
			tripId: trip.id,
			coordinates: snap.coordinates,
			progress: snap.progress,
			currentStopIndex: snap.currentStopIndex,
			updatedAt: prev?.updatedAt ?? nowIso,
			isSimulated: true
		};
	});

	const passengerIntents = Array.isArray(parsed.passengerIntents)
		? parsed.passengerIntents.filter((i) => i && tripById.has(i.tripId))
		: [];

	return {
		version: typeof parsed.version === 'number' ? parsed.version : seed.version,
		wilayas,
		cities,
		stops,
		urbanLines,
		intercityRoutes,
		buses,
		drivers,
		trips: migratedTrips,
		vehiclePositions,
		passengerIntents
	};
}
