import { CURRENT_DATASET_VERSION } from '#lib/domain/models.js';
import { measurePolyline } from '#lib/domain/geometry.js';
import {
	computeTripLiveSnapshot,
	getDefaultSpeedKmh,
	seedTimestampsFromProgress
} from '#lib/domain/simulation.js';

/**
 * Normalize an urban or intercity route entry defensively without injecting deleted seed records.
 * @template {{ id: string, stopIds?: any, geometry?: any, geometrySource?: string, shapingPoints?: any[] }} T
 * @param {any} route
 * @returns {T}
 */
function normalizeStoredRoute(route) {
	const hasExplicitSource =
		route.geometrySource === 'osrm' ||
		route.geometrySource === 'manual' ||
		route.geometrySource === 'schematic';
	const rawCoords = Array.isArray(route.geometry?.coordinates) ? route.geometry.coordinates : [];
	return {
		...route,
		stopIds: Array.isArray(route.stopIds) ? route.stopIds : [],
		geometry: {
			type: 'LineString',
			coordinates:
				rawCoords.length >= 2
					? rawCoords
					: [
							[3.0588, 36.7538],
							[3.065, 36.758]
						]
		},
		geometrySource: hasExplicitSource ? route.geometrySource : 'schematic',
		shapingPoints: Array.isArray(route.shapingPoints) ? route.shapingPoints : []
	};
}

/**
 * Merge seed items into existing stored items by id without creating duplicates.
 * When preferSeed is true, canonical seed fields override matched IDs (used for administrative wilayas/cities).
 * @template {{ id: string }} T
 * @param {any[]} existing
 * @param {T[]} seedItems
 * @param {boolean} [preferSeed]
 * @param {Set<string>} [deletedSet]
 * @returns {T[]}
 */
function mergeById(existing, seedItems, preferSeed = false, deletedSet = new Set()) {
	const safeExisting = Array.isArray(existing) ? existing.filter((x) => x && x.id) : [];
	if (preferSeed) {
		/** @type {T[]} */
		const merged = [];
		const seen = new Set();
		for (const seedItem of seedItems) {
			if (deletedSet.has(seedItem.id)) continue;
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
		if (!existingIds.has(seedItem.id) && !deletedSet.has(seedItem.id)) {
			result.push(seedItem);
			existingIds.add(seedItem.id);
		}
	}
	return result;
}

/**
 * Normalize or upgrade a stored urban line / intercity route during v1 -> v2 upgrade without restoring deleted IDs.
 * @template {{ id: string, stopIds?: any, geometry?: any, geometrySource?: string, shapingPoints?: any[] }} T
 * @param {any[]} storedRoutes
 * @param {T[]} seedRoutes
 * @param {boolean} isLegacyUpgrade
 * @param {Set<string>} deletedSet
 * @returns {T[]}
 */
function migrateRoutes(storedRoutes, seedRoutes, isLegacyUpgrade, deletedSet) {
	const safeStored = Array.isArray(storedRoutes) ? storedRoutes.filter((r) => r && r.id) : [];
	const seedMap = new Map(seedRoutes.map((r) => [r.id, r]));
	const seen = new Set();

	/** @type {T[]} */
	const migrated = safeStored.map((route) => {
		seen.add(route.id);
		const seedRoute = seedMap.get(route.id);
		const hasExplicitSource =
			route.geometrySource === 'osrm' ||
			route.geometrySource === 'manual' ||
			route.geometrySource === 'schematic';

		// Upgrade unedited pre-OSRM seed routes that now ship precomputed OSRM road geometry
		const shouldUpgradeSeedOsrm =
			isLegacyUpgrade &&
			!hasExplicitSource &&
			seedRoute?.geometrySource === 'osrm' &&
			(route.geometry?.coordinates?.length ?? 0) < 25;

		const normalized = normalizeStoredRoute(route);
		return /** @type {T} */ ({
			...normalized,
			geometry: shouldUpgradeSeedOsrm ? seedRoute.geometry : normalized.geometry,
			geometrySource: shouldUpgradeSeedOsrm
				? 'osrm'
				: hasExplicitSource
					? route.geometrySource
					: isLegacyUpgrade
						? seedRoute?.geometrySource || 'schematic'
						: normalized.geometrySource
		});
	});

	if (isLegacyUpgrade) {
		for (const seedRoute of seedRoutes) {
			if (!seen.has(seedRoute.id) && !deletedSet.has(seedRoute.id)) {
				migrated.push(seedRoute);
			}
		}
	}
	return migrated;
}

/**
 * Safely migrate a persisted sutraf.dataset.v1 object to CURRENT_DATASET_VERSION (v2).
 * - Upgrades pre-v2 schemas (wilayas/cities expansion, OSRM backfill, timestamp migration) once cleanly
 * - Preserves intentional admin deletions across reloads once migrated (>= v2) and via deletedSeedIds
 * - Avoids duplicate IDs and preserves passengerIntents and user-created entities
 *
 * @param {any} parsed
 * @param {import('#lib/domain/models.js').TransportDataset} seed
 * @param {number} [nowMs]
 * @returns {import('#lib/domain/models.js').TransportDataset}
 */
export function migrateTransportDataset(parsed, seed, nowMs = Date.now()) {
	if (!parsed || typeof parsed !== 'object') return seed;

	const storedVersion = typeof parsed.version === 'number' ? parsed.version : 1;
	const isLegacyUpgrade = storedVersion < CURRENT_DATASET_VERSION;
	const deletedSeedIds = Array.isArray(parsed.deletedSeedIds)
		? Array.from(new Set(parsed.deletedSeedIds.filter((id) => typeof id === 'string')))
		: [];
	const deletedSet = new Set(deletedSeedIds);

	const wilayas = isLegacyUpgrade
		? mergeById(parsed.wilayas, seed.wilayas, true, deletedSet)
		: mergeById(parsed.wilayas, seed.wilayas, true);
	const cities = isLegacyUpgrade
		? mergeById(parsed.cities, seed.cities, true, deletedSet)
		: mergeById(parsed.cities, seed.cities, true);

	const stops = isLegacyUpgrade
		? mergeById(parsed.stops, seed.stops, false, deletedSet)
		: Array.isArray(parsed.stops)
			? parsed.stops.filter((s) => s && s.id)
			: [];
	const urbanLines = migrateRoutes(parsed.urbanLines, seed.urbanLines, isLegacyUpgrade, deletedSet);
	const intercityRoutes = migrateRoutes(
		parsed.intercityRoutes,
		seed.intercityRoutes,
		isLegacyUpgrade,
		deletedSet
	);
	const buses = isLegacyUpgrade
		? mergeById(parsed.buses, seed.buses, false, deletedSet)
		: Array.isArray(parsed.buses)
			? parsed.buses.filter((b) => b && b.id)
			: [];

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
	const baseDrivers = isLegacyUpgrade
		? mergeById(rawDrivers, seed.drivers, false, deletedSet)
		: rawDrivers.filter((d) => d && d.id);
	const drivers = baseDrivers.map((d) => ({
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
		version: CURRENT_DATASET_VERSION,
		deletedSeedIds,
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
