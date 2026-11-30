import { createLineString, generateEntityId } from '#lib/domain/models.js';
import {
	estimateStopArrivals,
	haversineKm,
	interpolatePointAlongLine
} from '#lib/domain/geometry.js';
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
		 * Get detailed urban line info including ordered stops, active trips, positions, and ETAs.
		 * @param {string} lineId
		 */
		getUrbanLineDetails(lineId) {
			const ds = repo.getAll();
			const line = ds.urbanLines.find((l) => l.id === lineId) ?? null;
			if (!line) return null;
			const stopMap = new Map(ds.stops.map((s) => [s.id, s]));
			const busMap = new Map(ds.buses.map((b) => [b.id, b]));
			const driverMap = new Map(ds.drivers.map((d) => [d.id, d]));
			const posMap = new Map(ds.vehiclePositions.map((p) => [p.tripId, p]));

			const stops = line.stopIds.map((id) => stopMap.get(id)).filter(Boolean);
			const trips = ds.trips
				.filter((t) => t.routeType === 'urban' && t.routeId === line.id)
				.map((trip) => {
					const position = posMap.get(trip.id) ?? null;
					const progress = position?.progress ?? 0;
					return {
						trip,
						bus: busMap.get(trip.busId) ?? null,
						driver: driverMap.get(trip.driverId) ?? null,
						position,
						stopEtas: estimateStopArrivals(line.stopIds, progress, 32)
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
		 * Transition a trip's status (validating allowed transitions).
		 * @param {string} tripId
		 * @param {import('#lib/domain/models.js').TripStatus} nextStatus
		 */
		transitionTripStatus(tripId, nextStatus) {
			const ds = repo.getAll();
			const existing = ds.trips.find((t) => t.id === tripId);
			if (!existing) throw new Error(`Trip ${tripId} not found.`);
			if (!canTransitionTripStatus(existing.status, nextStatus)) {
				throw new Error(`Invalid trip transition from ${existing.status} to ${nextStatus}.`);
			}

			return repo.update((draft) => {
				const trip = draft.trips.find((t) => t.id === tripId);
				if (!trip) return;
				trip.status = nextStatus;

				const routeInfo = getRouteGeometryAndStops(draft, trip.routeType, trip.routeId);
				if (!routeInfo) return;

				let pos = draft.vehiclePositions.find((p) => p.tripId === tripId);
				if (!pos) {
					pos = {
						tripId,
						coordinates: routeInfo.coords[0],
						progress: 0,
						currentStopIndex: 0,
						updatedAt: new Date().toISOString(),
						isSimulated: true
					};
					draft.vehiclePositions.push(pos);
				}

				if (nextStatus === 'Scheduled') {
					pos.progress = 0;
					pos.currentStopIndex = 0;
					pos.coordinates = routeInfo.coords[0];
				} else if (nextStatus === 'Completed') {
					pos.progress = 1;
					pos.currentStopIndex = Math.max(0, routeInfo.stopIds.length - 1);
					pos.coordinates = routeInfo.coords[routeInfo.coords.length - 1];
				}
				pos.updatedAt = new Date().toISOString();
			});
		},

		/**
		 * Set or advance simulated progress [0..1] for a trip.
		 * @param {string} tripId
		 * @param {number} progress
		 */
		setTripProgress(tripId, progress) {
			const clamped = Math.max(0, Math.min(1, Number(progress)));
			return repo.update((draft) => {
				const trip = draft.trips.find((t) => t.id === tripId);
				if (!trip) throw new Error(`Trip ${tripId} not found.`);
				const routeInfo = getRouteGeometryAndStops(draft, trip.routeType, trip.routeId);
				if (!routeInfo) throw new Error(`Route ${trip.routeId} not found.`);

				const coords = interpolatePointAlongLine(routeInfo.coords, clamped);
				const stopCount = routeInfo.stopIds.length;
				const currentStopIndex =
					stopCount > 1 ? Math.min(stopCount - 1, Math.floor(clamped * (stopCount - 1))) : 0;

				const existingPos = draft.vehiclePositions.find((p) => p.tripId === tripId);
				const nextPos = {
					tripId,
					coordinates: coords,
					progress: Number(clamped.toFixed(3)),
					currentStopIndex,
					updatedAt: new Date().toISOString(),
					isSimulated: /** @type {const} */ (true)
				};
				if (existingPos) {
					Object.assign(existingPos, nextPos);
				} else {
					draft.vehiclePositions.push(nextPos);
				}
			});
		},

		/**
		 * Advance all currently Running trips by a small simulation delta (wrapping or completing).
		 * @param {number} [step=0.05]
		 */
		tickRunningSimulations(step = 0.05) {
			return repo.update((draft) => {
				for (const trip of draft.trips) {
					if (trip.status !== 'Running') continue;
					const routeInfo = getRouteGeometryAndStops(draft, trip.routeType, trip.routeId);
					if (!routeInfo) continue;

					let pos = draft.vehiclePositions.find((p) => p.tripId === trip.id);
					if (!pos) {
						pos = {
							tripId: trip.id,
							coordinates: routeInfo.coords[0],
							progress: 0,
							currentStopIndex: 0,
							updatedAt: new Date().toISOString(),
							isSimulated: true
						};
						draft.vehiclePositions.push(pos);
					}
					let nextProgress = pos.progress + step;
					if (nextProgress > 1) {
						nextProgress = trip.routeType === 'urban' ? 0.05 : 1;
					}
					pos.progress = Number(nextProgress.toFixed(3));
					pos.coordinates = interpolatePointAlongLine(routeInfo.coords, pos.progress);
					const stopCount = routeInfo.stopIds.length;
					pos.currentStopIndex =
						stopCount > 1 ? Math.min(stopCount - 1, Math.floor(pos.progress * (stopCount - 1))) : 0;
					pos.updatedAt = new Date().toISOString();
				}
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
			});
		},

		/** @param {Omit<import('#lib/domain/models.js').UrbanLine, 'id'> & { id?: string }} input */
		saveUrbanLine(input) {
			const line = {
				...input,
				id: input.id || generateEntityId('line'),
				geometry: createLineString(input.geometry.coordinates),
				isSampleDemo: true
			};
			const errors = validateUrbanLine(line);
			if (errors.length) throw new Error(errors.join(' '));

			return repo.update((draft) => {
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
			});
		},

		/** @param {Omit<import('#lib/domain/models.js').IntercityRoute, 'id'> & { id?: string }} input */
		saveIntercityRoute(input) {
			const route = {
				...input,
				id: input.id || generateEntityId('ic'),
				geometry: createLineString(input.geometry.coordinates),
				isSampleDemo: true
			};
			const errors = validateIntercityRoute(route);
			if (errors.length) throw new Error(errors.join(' '));

			return repo.update((draft) => {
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
			});
		},

		/** @param {Omit<import('#lib/domain/models.js').Trip, 'id'> & { id?: string }} input */
		saveTrip(input) {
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
				const nextTrip = {
					...input,
					id: tripId,
					availableSeats: seats,
					isSampleDemo: true
				};

				const idx = draft.trips.findIndex((t) => t.id === tripId);
				if (idx >= 0) draft.trips[idx] = nextTrip;
				else draft.trips.push(nextTrip);

				// Sync driver's assignedTripIds cleanly
				for (const d of draft.drivers) {
					d.assignedTripIds = draft.trips.filter((t) => t.driverId === d.id).map((t) => t.id);
				}

				if (!draft.vehiclePositions.some((p) => p.tripId === tripId)) {
					draft.vehiclePositions.push({
						tripId,
						coordinates: routeInfo.coords[0],
						progress: 0,
						currentStopIndex: 0,
						updatedAt: new Date().toISOString(),
						isSimulated: true
					});
				}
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
			});
		},

		validateCurrentDataset() {
			return validateTransportDataset(repo.getAll());
		}
	};
}

export const transportService = createTransportService();
