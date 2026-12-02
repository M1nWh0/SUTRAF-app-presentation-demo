import { createLineString, generateEntityId } from '#lib/domain/models.js';
import { haversineKm, measurePolyline } from '#lib/domain/geometry.js';
import {
	buildCompletedSimulationState,
	buildPausedSimulationState,
	buildResetSimulationState,
	buildRunningSimulationState,
	buildUpdatedSpeedState,
	computeTripLiveSnapshot,
	getDefaultSpeedKmh,
	normalizeSpeedKmh
} from '#lib/domain/simulation.js';
import {
	canTransitionTripStatus,
	validateBus,
	validateDriver,
	validateIntercityRoute,
	validateStop,
	validateTransportDataset,
	validateUrbanLine
} from '#lib/domain/validation.js';
import { createTransportRepository } from '#lib/repositories/transport-repository.js';

/**
 * @typedef {ReturnType<typeof createTransportRepository>} TransportRepo
 */

/**
 * Create domain services operating on top of a TransportRepository.
 * @param {TransportRepo} [repo]
 */
export function createTransportService(repo = createTransportRepository()) {
	/**
	 * @param {import('#lib/domain/models.js').TransportDataset} dataset
	 * @param {'urban' | 'intercity'} routeType
	 * @param {string} routeId
	 */
	function getRouteGeometryAndStops(dataset, routeType, routeId) {
		const route =
			routeType === 'urban'
				? dataset.urbanLines.find((l) => l.id === routeId)
				: dataset.intercityRoutes.find((r) => r.id === routeId);
		return route ? { route, coords: route.geometry.coordinates, stopIds: route.stopIds } : null;
	}

	/**
	 * Track explicitly deleted IDs so upgrades never resurrect user-removed records.
	 * @param {import('#lib/domain/models.js').TransportDataset} draft
	 * @param {...string} ids
	 */
	function markDeletedIds(draft, ...ids) {
		const next = new Set(Array.isArray(draft.deletedSeedIds) ? draft.deletedSeedIds : []);
		for (const id of ids) {
			if (id) next.add(id);
		}
		draft.deletedSeedIds = Array.from(next);
	}

	/**
	 * Remove an ID from the deletion tombstone list when saved/re-created.
	 * @param {import('#lib/domain/models.js').TransportDataset} draft
	 * @param {string} id
	 */
	function unmarkDeletedId(draft, id) {
		if (!Array.isArray(draft.deletedSeedIds) || !draft.deletedSeedIds.length) return;
		draft.deletedSeedIds = draft.deletedSeedIds.filter((item) => item !== id);
	}

	return {
		getDataset() {
			return repo.getAll();
		},

		resetToSeed() {
			return repo.reset();
		},

		/**
		 * Find the closest mock city/wilaya to given [lng, lat] coordinates.
		 * @param {[number, number]} coords
		 */
		findNearestArea(coords) {
			const ds = repo.getAll();
			let bestCity = ds.cities[0] ?? null;
			let bestDist = Infinity;
			for (const city of ds.cities) {
				if (!city.coordinates) continue;
				const dist = haversineKm(coords, city.coordinates);
				if (dist < bestDist) {
					bestDist = dist;
					bestCity = city;
				}
			}
			const wilaya = bestCity ? (ds.wilayas.find((w) => w.id === bestCity.wilayaId) ?? null) : null;
			return {
				city: bestCity,
				wilaya,
				distanceKm: Number.isFinite(bestDist) ? Math.round(bestDist) : null
			};
		},

		/**
		 * List urban lines for a city (or all if cityId omitted).
		 * @param {string} [cityId]
		 */
		getUrbanLinesForCity(cityId) {
			const ds = repo.getAll();
			return cityId ? ds.urbanLines.filter((l) => l.cityId === cityId) : ds.urbanLines;
		},

		/**
		 * Get detailed urban line info including ordered stops, active trips, live snapshots, and ETAs.
		 * @param {string} lineId
		 * @param {number} [nowMs]
		 */
		getUrbanLineDetails(lineId, nowMs = Date.now()) {
			const ds = repo.getAll();
			const line = ds.urbanLines.find((l) => l.id === lineId) ?? null;
			if (!line) return null;
			const stopMap = new Map(ds.stops.map((s) => [s.id, s]));
			const busMap = new Map(ds.buses.map((b) => [b.id, b]));
			const driverMap = new Map(ds.drivers.map((d) => [d.id, d]));
			const posMap = new Map(ds.vehiclePositions.map((p) => [p.tripId, p]));

			const stops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
				line.stopIds.map((id) => stopMap.get(id)).filter(Boolean)
			);
			const trips = ds.trips
				.filter((t) => t.routeType === 'urban' && t.routeId === line.id)
				.map((trip) => {
					const snapshot = computeTripLiveSnapshot(trip, line.geometry.coordinates, stops, nowMs);
					const basePos = posMap.get(trip.id) ?? null;
					const position = basePos
						? {
								...basePos,
								coordinates: snapshot.coordinates,
								progress: snapshot.progress,
								currentStopIndex: snapshot.currentStopIndex
							}
						: null;
					return {
						trip,
						bus: busMap.get(trip.busId) ?? null,
						driver: driverMap.get(trip.driverId) ?? null,
						position,
						snapshot,
						stopEtas: snapshot.stopArrivals
					};
				});

			return { line, stops, trips };
		},

		/**
		 * Search intercity trips matching originCityId and destinationCityId.
		 * @param {string} originCityId
		 * @param {string} destinationCityId
		 */
		searchIntercityTrips(originCityId, destinationCityId) {
			if (!originCityId || !destinationCityId || originCityId === destinationCityId) {
				return [];
			}
			const ds = repo.getAll();
			const stopMap = new Map(ds.stops.map((s) => [s.id, s]));
			const busMap = new Map(ds.buses.map((b) => [b.id, b]));
			const driverMap = new Map(ds.drivers.map((d) => [d.id, d]));
			const posMap = new Map(ds.vehiclePositions.map((p) => [p.tripId, p]));
			const intentMap = new Map(ds.passengerIntents.map((i) => [i.tripId, i]));

			const matchingRoutes = ds.intercityRoutes.filter(
				(r) => r.originCityId === originCityId && r.destinationCityId === destinationCityId
			);
			const routeMap = new Map(matchingRoutes.map((r) => [r.id, r]));

			return ds.trips
				.filter((t) => t.routeType === 'intercity' && routeMap.has(t.routeId))
				.map((trip) => {
					const route = routeMap.get(trip.routeId);
					return {
						trip,
						route,
						bus: busMap.get(trip.busId) ?? null,
						driver: driverMap.get(trip.driverId) ?? null,
						position: posMap.get(trip.id) ?? null,
						stops: (route?.stopIds ?? []).map((id) => stopMap.get(id)).filter(Boolean),
						intent: intentMap.get(trip.id) ?? null
					};
				});
		},

		/**
		 * Save or toggle a local "I'll wait here" passenger demonstration intent.
		 * @param {string} tripId
		 * @param {string} boardingStopId
		 */
		setPassengerIntent(tripId, boardingStopId) {
			return repo.update((ds) => {
				const idx = ds.passengerIntents.findIndex((i) => i.tripId === tripId);
				const next = {
					tripId,
					boardingStopId,
					localStatus: /** @type {const} */ ('waiting'),
					updatedAt: new Date().toISOString()
				};
				if (idx >= 0) {
					ds.passengerIntents[idx] = next;
				} else {
					ds.passengerIntents.push(next);
				}
			});
		},

		/**
		 * Clear a local passenger waiting intent for a trip.
		 * @param {string} tripId
		 */
		clearPassengerIntent(tripId) {
			return repo.update((ds) => {
				ds.passengerIntents = ds.passengerIntents.filter((i) => i.tripId !== tripId);
			});
		},

		/**
		 * Transition a trip's status (validating allowed lifecycle transitions) using timestamps.
		 * @param {string} tripId
		 * @param {import('#lib/domain/models.js').TripStatus} nextStatus
		 * @param {number} [nowMs]
		 */
		transitionTripStatus(tripId, nextStatus, nowMs = Date.now()) {
			const ds = repo.getAll();
			const existing = ds.trips.find((t) => t.id === tripId);
			if (!existing) throw new Error(`Trip ${tripId} not found.`);
			if (!canTransitionTripStatus(existing.status, nextStatus)) {
				throw new Error(`Invalid trip transition from ${existing.status} to ${nextStatus}.`);
			}

			return repo.update((draft) => {
				const trip = draft.trips.find((t) => t.id === tripId);
				if (!trip) return;

				const routeInfo = getRouteGeometryAndStops(draft, trip.routeType, trip.routeId);
				const coords = routeInfo?.coords ?? [];
				const { totalKm } = measurePolyline(coords);

				/** @type {Pick<import('#lib/domain/models.js').Trip, 'status' | 'speedKmh' | 'startedAt' | 'elapsedBeforeCurrentRunMs' | 'updatedAt'>} */
				let sim;
				if (nextStatus === 'Running') {
					sim = buildRunningSimulationState(trip, nowMs);
				} else if (nextStatus === 'Paused') {
					sim = buildPausedSimulationState(trip, nowMs, totalKm);
				} else if (nextStatus === 'Completed') {
					sim = buildCompletedSimulationState(trip, nowMs, totalKm);
				} else {
					sim = { ...buildResetSimulationState(trip, nowMs), status: nextStatus };
				}
				Object.assign(trip, sim);

				if (!routeInfo) return;
				const stopMap = new Map(draft.stops.map((s) => [s.id, s]));
				const orderedStops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
					routeInfo.stopIds.map((id) => stopMap.get(id)).filter(Boolean)
				);
				const snap = computeTripLiveSnapshot(trip, coords, orderedStops, nowMs);

				const nextPos = {
					tripId,
					coordinates: snap.coordinates,
					progress: snap.progress,
					currentStopIndex: snap.currentStopIndex,
					updatedAt: sim.updatedAt,
					isSimulated: /** @type {const} */ (true)
				};
				const posIdx = draft.vehiclePositions.findIndex((p) => p.tripId === tripId);
				if (posIdx >= 0) draft.vehiclePositions[posIdx] = nextPos;
				else draft.vehiclePositions.push(nextPos);
			});
		},

		/**
		 * Reset a trip simulation back to Scheduled at the origin stop.
		 * @param {string} tripId
		 * @param {number} [nowMs]
		 */
		resetTripSimulation(tripId, nowMs = Date.now()) {
			return repo.update((draft) => {
				const trip = draft.trips.find((t) => t.id === tripId);
				if (!trip) throw new Error(`Trip ${tripId} not found.`);
				const routeInfo = getRouteGeometryAndStops(draft, trip.routeType, trip.routeId);
				const sim = buildResetSimulationState(trip, nowMs);
				Object.assign(trip, sim);

				if (!routeInfo) return;
				const nextPos = {
					tripId,
					coordinates: routeInfo.coords[0] ?? /** @type {[number, number]} */ ([3.0588, 36.7538]),
					progress: 0,
					currentStopIndex: 0,
					updatedAt: sim.updatedAt,
					isSimulated: /** @type {const} */ (true)
				};
				const posIdx = draft.vehiclePositions.findIndex((p) => p.tripId === tripId);
				if (posIdx >= 0) draft.vehiclePositions[posIdx] = nextPos;
				else draft.vehiclePositions.push(nextPos);
			});
		},

		/**
		 * Adjust expected driving speed (km/h) without jumping or teleporting current position.
		 * @param {string} tripId
		 * @param {number} speedKmh
		 * @param {number} [nowMs]
		 */
		setTripSpeed(tripId, speedKmh, nowMs = Date.now()) {
			return repo.update((draft) => {
				const trip = draft.trips.find((t) => t.id === tripId);
				if (!trip) throw new Error(`Trip ${tripId} not found.`);
				const routeInfo = getRouteGeometryAndStops(draft, trip.routeType, trip.routeId);
				const coords = routeInfo?.coords ?? [];
				const { totalKm } = measurePolyline(coords);

				const sim = buildUpdatedSpeedState(trip, speedKmh, nowMs, totalKm);
				Object.assign(trip, sim);

				if (!routeInfo) return;
				const stopMap = new Map(draft.stops.map((s) => [s.id, s]));
				const orderedStops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
					routeInfo.stopIds.map((id) => stopMap.get(id)).filter(Boolean)
				);
				const snap = computeTripLiveSnapshot(trip, coords, orderedStops, nowMs);
				const nextPos = {
					tripId,
					coordinates: snap.coordinates,
					progress: snap.progress,
					currentStopIndex: snap.currentStopIndex,
					updatedAt: sim.updatedAt,
					isSimulated: /** @type {const} */ (true)
				};
				const posIdx = draft.vehiclePositions.findIndex((p) => p.tripId === tripId);
				if (posIdx >= 0) draft.vehiclePositions[posIdx] = nextPos;
				else draft.vehiclePositions.push(nextPos);
			});
		},

		// --- Admin CRUD operations ---

		/** @param {Omit<import('#lib/domain/models.js').Stop, 'id'> & { id?: string }} input */
		saveStop(input) {
			const stop = {
				...input,
				id: input.id || generateEntityId('stop'),
				coordinates: /** @type {[number, number]} */ ([
					Number(input.coordinates[0]),
					Number(input.coordinates[1])
				])
			};
			const errors = validateStop(stop);
			if (errors.length) throw new Error(errors.join(' '));

			return repo.update((draft) => {
				unmarkDeletedId(draft, stop.id);
				const idx = draft.stops.findIndex((s) => s.id === stop.id);
				if (idx >= 0) draft.stops[idx] = stop;
				else draft.stops.push(stop);
			});
		},

		/** @param {string} stopId */
		deleteStop(stopId) {
			return repo.update((draft) => {
				const usedByUrban = draft.urbanLines.some((l) => l.stopIds.includes(stopId));
				const usedByIntercity = draft.intercityRoutes.some((r) => r.stopIds.includes(stopId));
				if (usedByUrban || usedByIntercity) {
					throw new Error('Cannot delete a stop currently assigned to an active route.');
				}
				draft.stops = draft.stops.filter((s) => s.id !== stopId);
				markDeletedIds(draft, stopId);
			});
		},

		/** @param {Omit<import('#lib/domain/models.js').UrbanLine, 'id'> & { id?: string }} input */
		saveUrbanLine(input) {
			const line = {
				...input,
				id: input.id || generateEntityId('line'),
				geometry: createLineString(input.geometry.coordinates),
				geometrySource: input.geometrySource || 'manual',
				shapingPoints: Array.isArray(input.shapingPoints) ? input.shapingPoints : [],
				isSampleDemo: true
			};
			const errors = validateUrbanLine(line);
			if (errors.length) throw new Error(errors.join(' '));

			return repo.update((draft) => {
				unmarkDeletedId(draft, line.id);
				const idx = draft.urbanLines.findIndex((l) => l.id === line.id);
				if (idx >= 0) draft.urbanLines[idx] = line;
				else draft.urbanLines.push(line);
			});
		},

		/** @param {string} lineId */
		deleteUrbanLine(lineId) {
			return repo.update((draft) => {
				draft.urbanLines = draft.urbanLines.filter((l) => l.id !== lineId);
				const removedTripIds = new Set(
					draft.trips
						.filter((t) => t.routeType === 'urban' && t.routeId === lineId)
						.map((t) => t.id)
				);
				draft.trips = draft.trips.filter((t) => !removedTripIds.has(t.id));
				draft.vehiclePositions = draft.vehiclePositions.filter(
					(p) => !removedTripIds.has(p.tripId)
				);
				draft.passengerIntents = draft.passengerIntents.filter(
					(i) => !removedTripIds.has(i.tripId)
				);
				for (const d of draft.drivers) {
					d.assignedTripIds = d.assignedTripIds.filter((id) => !removedTripIds.has(id));
				}
				markDeletedIds(draft, lineId, ...removedTripIds);
			});
		},

		/** @param {Omit<import('#lib/domain/models.js').IntercityRoute, 'id'> & { id?: string }} input */
		saveIntercityRoute(input) {
			const route = {
				...input,
				id: input.id || generateEntityId('ic'),
				geometry: createLineString(input.geometry.coordinates),
				geometrySource: input.geometrySource || 'manual',
				shapingPoints: Array.isArray(input.shapingPoints) ? input.shapingPoints : [],
				isSampleDemo: true
			};
			const errors = validateIntercityRoute(route);
			if (errors.length) throw new Error(errors.join(' '));

			return repo.update((draft) => {
				unmarkDeletedId(draft, route.id);
				const idx = draft.intercityRoutes.findIndex((r) => r.id === route.id);
				if (idx >= 0) draft.intercityRoutes[idx] = route;
				else draft.intercityRoutes.push(route);
			});
		},

		/** @param {string} routeId */
		deleteIntercityRoute(routeId) {
			return repo.update((draft) => {
				draft.intercityRoutes = draft.intercityRoutes.filter((r) => r.id !== routeId);
				const removedTripIds = new Set(
					draft.trips
						.filter((t) => t.routeType === 'intercity' && t.routeId === routeId)
						.map((t) => t.id)
				);
				draft.trips = draft.trips.filter((t) => !removedTripIds.has(t.id));
				draft.vehiclePositions = draft.vehiclePositions.filter(
					(p) => !removedTripIds.has(p.tripId)
				);
				draft.passengerIntents = draft.passengerIntents.filter(
					(i) => !removedTripIds.has(i.tripId)
				);
				for (const d of draft.drivers) {
					d.assignedTripIds = d.assignedTripIds.filter((id) => !removedTripIds.has(id));
				}
				markDeletedIds(draft, routeId, ...removedTripIds);
			});
		},

		/** @param {Omit<import('#lib/domain/models.js').Bus, 'id'> & { id?: string }} input */
		saveBus(input) {
			const bus = {
				...input,
				id: input.id || generateEntityId('bus'),
				capacity: Number(input.capacity)
			};
			const errors = validateBus(bus);
			if (errors.length) throw new Error(errors.join(' '));

			return repo.update((draft) => {
				unmarkDeletedId(draft, bus.id);
				const idx = draft.buses.findIndex((b) => b.id === bus.id);
				if (idx >= 0) draft.buses[idx] = bus;
				else draft.buses.push(bus);
			});
		},

		/** @param {string} busId */
		deleteBus(busId) {
			return repo.update((draft) => {
				if (draft.trips.some((t) => t.busId === busId)) {
					throw new Error('Cannot delete a bus assigned to an existing trip.');
				}
				draft.buses = draft.buses.filter((b) => b.id !== busId);
				markDeletedIds(draft, busId);
			});
		},

		/** @param {Omit<import('#lib/domain/models.js').Driver, 'id'> & { id?: string }} input */
		saveDriver(input) {
			const driver = {
				...input,
				id: input.id || generateEntityId('drv'),
				assignedTripIds: Array.isArray(input.assignedTripIds) ? input.assignedTripIds : []
			};
			const errors = validateDriver(driver);
			if (errors.length) throw new Error(errors.join(' '));

			return repo.update((draft) => {
				unmarkDeletedId(draft, driver.id);
				const idx = draft.drivers.findIndex((d) => d.id === driver.id);
				if (idx >= 0) draft.drivers[idx] = driver;
				else draft.drivers.push(driver);
			});
		},

		/** @param {string} driverId */
		deleteDriver(driverId) {
			return repo.update((draft) => {
				if (draft.trips.some((t) => t.driverId === driverId)) {
					throw new Error('Cannot delete a driver assigned to an existing trip.');
				}
				draft.drivers = draft.drivers.filter((d) => d.id !== driverId);
				markDeletedIds(draft, driverId);
			});
		},

		/**
		 * @param {Omit<import('#lib/domain/models.js').Trip, 'id' | 'speedKmh' | 'startedAt' | 'elapsedBeforeCurrentRunMs' | 'updatedAt'> & {
		 *   id?: string,
		 *   speedKmh?: number,
		 *   startedAt?: string | null,
		 *   elapsedBeforeCurrentRunMs?: number,
		 *   updatedAt?: string
		 * }} input
		 * @param {number} [nowMs]
		 */
		saveTrip(input, nowMs = Date.now()) {
			const tripId = input.id || generateEntityId('trip');
			return repo.update((draft) => {
				const bus = draft.buses.find((b) => b.id === input.busId);
				if (!bus) throw new Error('Selected bus does not exist.');
				const driver = draft.drivers.find((d) => d.id === input.driverId);
				if (!driver) throw new Error('Selected driver does not exist.');
				const routeInfo = getRouteGeometryAndStops(draft, input.routeType, input.routeId);
				if (!routeInfo) throw new Error('Selected route does not exist.');

				const seats = Math.max(
					0,
					Math.min(bus.capacity, Number(input.availableSeats ?? bus.capacity))
				);
				const existing = draft.trips.find((t) => t.id === tripId) ?? null;
				const { totalKm } = measurePolyline(routeInfo.coords);
				const speedKmh = normalizeSpeedKmh(
					input.speedKmh ?? existing?.speedKmh ?? getDefaultSpeedKmh(input.routeType),
					input.routeType
				);
				const nextStatus = input.status;

				/** @type {Pick<import('#lib/domain/models.js').Trip, 'status' | 'speedKmh' | 'startedAt' | 'elapsedBeforeCurrentRunMs' | 'updatedAt'>} */
				let simState;
				if (existing && existing.status === nextStatus && typeof existing.speedKmh === 'number') {
					simState = buildUpdatedSpeedState(existing, speedKmh, nowMs, totalKm);
				} else if (nextStatus === 'Running') {
					simState = buildRunningSimulationState(
						/** @type {import('#lib/domain/models.js').Trip} */ ({
							...(existing ?? {}),
							routeType: input.routeType,
							speedKmh,
							status: existing?.status === 'Paused' ? 'Paused' : 'Scheduled',
							elapsedBeforeCurrentRunMs: existing?.elapsedBeforeCurrentRunMs ?? 0
						}),
						nowMs
					);
				} else if (nextStatus === 'Paused' && existing) {
					simState = buildPausedSimulationState({ ...existing, speedKmh }, nowMs, totalKm);
				} else if (nextStatus === 'Completed') {
					simState = buildCompletedSimulationState(
						/** @type {import('#lib/domain/models.js').Trip} */ ({
							...(existing ?? {}),
							routeType: input.routeType,
							speedKmh,
							elapsedBeforeCurrentRunMs: existing?.elapsedBeforeCurrentRunMs ?? 0
						}),
						nowMs,
						totalKm
					);
				} else {
					simState = {
						...buildResetSimulationState(
							/** @type {import('#lib/domain/models.js').Trip} */ ({
								...(existing ?? {}),
								routeType: input.routeType,
								speedKmh
							}),
							nowMs
						),
						status: nextStatus
					};
				}

				const nextTrip = /** @type {import('#lib/domain/models.js').Trip} */ ({
					...input,
					id: tripId,
					availableSeats: seats,
					...simState,
					isSampleDemo: true
				});

				const idx = draft.trips.findIndex((t) => t.id === tripId);
				unmarkDeletedId(draft, tripId);
				if (idx >= 0) draft.trips[idx] = nextTrip;
				else draft.trips.push(nextTrip);

				// Sync driver's assignedTripIds cleanly
				for (const d of draft.drivers) {
					d.assignedTripIds = draft.trips.filter((t) => t.driverId === d.id).map((t) => t.id);
				}

				const stopMap = new Map(draft.stops.map((s) => [s.id, s]));
				const orderedStops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
					routeInfo.stopIds.map((id) => stopMap.get(id)).filter(Boolean)
				);
				const snap = computeTripLiveSnapshot(nextTrip, routeInfo.coords, orderedStops, nowMs);
				const posIdx = draft.vehiclePositions.findIndex((p) => p.tripId === tripId);
				const posRecord = {
					tripId,
					coordinates: snap.coordinates,
					progress: snap.progress,
					currentStopIndex: snap.currentStopIndex,
					updatedAt: simState.updatedAt,
					isSimulated: /** @type {const} */ (true)
				};
				if (posIdx >= 0) draft.vehiclePositions[posIdx] = posRecord;
				else draft.vehiclePositions.push(posRecord);
			});
		},

		/** @param {string} tripId */
		deleteTrip(tripId) {
			return repo.update((draft) => {
				draft.trips = draft.trips.filter((t) => t.id !== tripId);
				draft.vehiclePositions = draft.vehiclePositions.filter((p) => p.tripId !== tripId);
				draft.passengerIntents = draft.passengerIntents.filter((i) => i.tripId !== tripId);
				for (const d of draft.drivers) {
					d.assignedTripIds = d.assignedTripIds.filter((id) => id !== tripId);
				}
				markDeletedIds(draft, tripId);
			});
		},

		validateCurrentDataset() {
			return validateTransportDataset(repo.getAll());
		}
	};
}

export const transportService = createTransportService();
