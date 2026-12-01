import {
	BUS_STATUSES,
	GEOMETRY_SOURCES,
	LINE_STATUSES,
	STOP_KINDS,
	TRIP_STATUSES,
	VALID_TRIP_TRANSITIONS
} from '#lib/domain/models.js';

/**
 * Validate a [longitude, latitude] coordinate pair.
 * @param {any} coords
 * @returns {boolean}
 */
export function isValidCoordinates(coords) {
	if (!Array.isArray(coords) || coords.length !== 2) return false;
	const [lng, lat] = coords;
	return (
		typeof lng === 'number' &&
		typeof lat === 'number' &&
		Number.isFinite(lng) &&
		Number.isFinite(lat) &&
		lng >= -180 &&
		lng <= 180 &&
		lat >= -90 &&
		lat <= 90
	);
}

/**
 * Check if a trip status transition is valid.
 * @param {string} fromStatus
 * @param {string} toStatus
 * @returns {boolean}
 */
export function canTransitionTripStatus(fromStatus, toStatus) {
	if (fromStatus === toStatus) return true;
	const allowed = VALID_TRIP_TRANSITIONS[fromStatus];
	return Array.isArray(allowed) && allowed.includes(toStatus);
}

/**
 * Validate a Stop entity.
 * @param {any} stop
 * @returns {string[]}
 */
export function validateStop(stop) {
	const errors = [];
	if (!stop?.id) errors.push('Stop id is required.');
	if (!stop?.cityId) errors.push('Stop cityId is required.');
	if (!stop?.wilayaId) errors.push('Stop wilayaId is required.');
	if (!stop?.nameEn?.trim()) errors.push('Stop English name is required.');
	if (!isValidCoordinates(stop?.coordinates)) errors.push('Stop coordinates must be [lng, lat].');
	if (!STOP_KINDS.includes(stop?.kind)) errors.push('Invalid stop kind.');
	return errors;
}

/**
 * Validate an UrbanLine entity.
 * @param {any} line
 * @returns {string[]}
 */
export function validateUrbanLine(line) {
	const errors = [];
	if (!line?.id) errors.push('UrbanLine id is required.');
	if (!line?.cityId) errors.push('UrbanLine cityId is required.');
	if (!line?.wilayaId) errors.push('UrbanLine wilayaId is required.');
	if (!line?.code?.trim()) errors.push('Line code is required.');
	if (!line?.nameEn?.trim()) errors.push('Line name is required.');
	if (!LINE_STATUSES.includes(line?.status)) errors.push('Invalid line status.');
	if (!Array.isArray(line?.stopIds) || line.stopIds.length < 2) {
		errors.push('UrbanLine must have at least 2 ordered stops.');
	}
	if (new Set(line?.stopIds ?? []).size !== (line?.stopIds ?? []).length) {
		errors.push('UrbanLine stopIds must not contain duplicates.');
	}
	if (
		line?.geometry?.type !== 'LineString' ||
		!Array.isArray(line?.geometry?.coordinates) ||
		line.geometry.coordinates.length < 2 ||
		!line.geometry.coordinates.every(isValidCoordinates)
	) {
		errors.push('UrbanLine geometry must be a valid GeoJSON LineString with at least 2 points.');
	}
	if (line?.geometrySource && !GEOMETRY_SOURCES.includes(line.geometrySource)) {
		errors.push('Invalid geometrySource on UrbanLine.');
	}
	if (
		Array.isArray(line?.shapingPoints) &&
		!line.shapingPoints.every((pt) => isValidCoordinates(pt))
	) {
		errors.push('UrbanLine shapingPoints must contain valid [lng, lat] coordinates.');
	}
	return errors;
}

/**
 * Validate an IntercityRoute entity.
 * @param {any} route
 * @returns {string[]}
 */
export function validateIntercityRoute(route) {
	const errors = [];
	if (!route?.id) errors.push('IntercityRoute id is required.');
	if (!route?.originCityId) errors.push('Origin city is required.');
	if (!route?.destinationCityId) errors.push('Destination city is required.');
	if (route?.originCityId && route.originCityId === route.destinationCityId) {
		errors.push('Origin and destination cities must be different.');
	}
	if (!route?.nameEn?.trim()) errors.push('Intercity route name is required.');
	if (!Array.isArray(route?.stopIds) || route.stopIds.length < 2) {
		errors.push('Intercity route must include at least 2 ordered stops.');
	}
	if (new Set(route?.stopIds ?? []).size !== (route?.stopIds ?? []).length) {
		errors.push('Intercity route stopIds must not contain duplicates.');
	}
	if (
		route?.geometry?.type !== 'LineString' ||
		!Array.isArray(route?.geometry?.coordinates) ||
		route.geometry.coordinates.length < 2 ||
		!route.geometry.coordinates.every(isValidCoordinates)
	) {
		errors.push('Intercity route geometry must be a valid GeoJSON LineString.');
	}
	if (route?.geometrySource && !GEOMETRY_SOURCES.includes(route.geometrySource)) {
		errors.push('Invalid geometrySource on IntercityRoute.');
	}
	if (
		Array.isArray(route?.shapingPoints) &&
		!route.shapingPoints.every((pt) => isValidCoordinates(pt))
	) {
		errors.push('Intercity route shapingPoints must contain valid [lng, lat] coordinates.');
	}
	return errors;
}

/**
 * Validate a Bus entity.
 * @param {any} bus
 * @returns {string[]}
 */
export function validateBus(bus) {
	const errors = [];
	if (!bus?.id) errors.push('Bus id is required.');
	if (!bus?.label?.trim()) errors.push('Bus label is required.');
	if (!bus?.model?.trim()) errors.push('Bus model is required.');
	if (!Number.isInteger(bus?.capacity) || bus.capacity < 1) {
		errors.push('Bus capacity must be a positive integer.');
	}
	if (!BUS_STATUSES.includes(bus?.status)) errors.push('Invalid bus status.');
	return errors;
}

/**
 * Validate a Driver entity.
 * @param {any} driver
 * @returns {string[]}
 */
export function validateDriver(driver) {
	const errors = [];
	if (!driver?.id) errors.push('Driver id is required.');
	if (!driver?.displayNameEn?.trim()) errors.push('Driver display name is required.');
	if (!driver?.contactLabel?.trim()) errors.push('Driver contact label is required.');
	return errors;
}

/**
 * Validate referential integrity across an entire transport dataset.
 * @param {import('./models.js').TransportDataset} dataset
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateTransportDataset(dataset) {
	const errors = [];
	if (!dataset || typeof dataset !== 'object') {
		return { valid: false, errors: ['Dataset must be an object.'] };
	}

	const wilayaIds = new Set(dataset.wilayas.map((w) => w.id));
	const cityMap = new Map(dataset.cities.map((c) => [c.id, c]));
	const stopMap = new Map(dataset.stops.map((s) => [s.id, s]));
	const urbanMap = new Map(dataset.urbanLines.map((l) => [l.id, l]));
	const intercityMap = new Map(dataset.intercityRoutes.map((r) => [r.id, r]));
	const busMap = new Map(dataset.buses.map((b) => [b.id, b]));
	const driverMap = new Map(dataset.drivers.map((d) => [d.id, d]));

	for (const city of dataset.cities) {
		if (!wilayaIds.has(city.wilayaId)) {
			errors.push(`City ${city.id} references unknown wilaya ${city.wilayaId}.`);
		}
	}

	for (const stop of dataset.stops) {
		errors.push(...validateStop(stop));
		const city = cityMap.get(stop.cityId);
		if (!city) {
			errors.push(`Stop ${stop.id} references unknown city ${stop.cityId}.`);
		} else if (city.wilayaId !== stop.wilayaId) {
			errors.push(`Stop ${stop.id} wilayaId does not match city ${city.id}.`);
		}
	}

	for (const line of dataset.urbanLines) {
		errors.push(...validateUrbanLine(line));
		if (!cityMap.has(line.cityId)) {
			errors.push(`UrbanLine ${line.id} references unknown city ${line.cityId}.`);
		}
		for (const stopId of line.stopIds) {
			if (!stopMap.has(stopId)) {
				errors.push(`UrbanLine ${line.id} references unknown stop ${stopId}.`);
			}
		}
	}

	for (const route of dataset.intercityRoutes) {
		errors.push(...validateIntercityRoute(route));
		if (!cityMap.has(route.originCityId)) {
			errors.push(`IntercityRoute ${route.id} references unknown origin ${route.originCityId}.`);
		}
		if (!cityMap.has(route.destinationCityId)) {
			errors.push(
				`IntercityRoute ${route.id} references unknown destination ${route.destinationCityId}.`
			);
		}
		for (const stopId of route.stopIds) {
			if (!stopMap.has(stopId)) {
				errors.push(`IntercityRoute ${route.id} references unknown stop ${stopId}.`);
			}
		}
	}

	for (const bus of dataset.buses) {
		errors.push(...validateBus(bus));
	}

	for (const driver of dataset.drivers) {
		errors.push(...validateDriver(driver));
	}

	const tripIds = new Set();
	for (const trip of dataset.trips) {
		tripIds.add(trip.id);
		if (trip.routeType !== 'urban' && trip.routeType !== 'intercity') {
			errors.push(`Trip ${trip.id} has invalid routeType ${trip.routeType}.`);
		}
		const route =
			trip.routeType === 'urban' ? urbanMap.get(trip.routeId) : intercityMap.get(trip.routeId);
		if (!route) {
			errors.push(`Trip ${trip.id} references unknown ${trip.routeType} route ${trip.routeId}.`);
		}
		const bus = busMap.get(trip.busId);
		if (!bus) {
			errors.push(`Trip ${trip.id} references unknown bus ${trip.busId}.`);
		} else if (trip.availableSeats < 0 || trip.availableSeats > bus.capacity) {
			errors.push(`Trip ${trip.id} availableSeats (${trip.availableSeats}) exceeds bus capacity.`);
		}
		if (!driverMap.has(trip.driverId)) {
			errors.push(`Trip ${trip.id} references unknown driver ${trip.driverId}.`);
		}
		if (!TRIP_STATUSES.includes(trip.status)) {
			errors.push(`Trip ${trip.id} has invalid status ${trip.status}.`);
		}
		if (
			typeof trip.speedKmh !== 'number' ||
			!Number.isFinite(trip.speedKmh) ||
			trip.speedKmh <= 0
		) {
			errors.push(`Trip ${trip.id} must have a positive speedKmh.`);
		}
		if (
			typeof trip.elapsedBeforeCurrentRunMs !== 'number' ||
			!Number.isFinite(trip.elapsedBeforeCurrentRunMs) ||
			trip.elapsedBeforeCurrentRunMs < 0
		) {
			errors.push(`Trip ${trip.id} must have non-negative elapsedBeforeCurrentRunMs.`);
		}
		if (
			trip.status === 'Running' &&
			(!trip.startedAt || Number.isNaN(Date.parse(trip.startedAt)))
		) {
			errors.push(`Running trip ${trip.id} must have a valid startedAt ISO timestamp.`);
		}
		if (route) {
			const routeStopSet = new Set(route.stopIds);
			for (const st of trip.stopTimes ?? []) {
				if (!routeStopSet.has(st.stopId)) {
					errors.push(`Trip ${trip.id} stopTime references stop ${st.stopId} not in route.`);
				}
			}
		}
	}

	for (const pos of dataset.vehiclePositions) {
		if (!tripIds.has(pos.tripId)) {
			errors.push(`VehiclePosition references unknown trip ${pos.tripId}.`);
		}
		if (!isValidCoordinates(pos.coordinates)) {
			errors.push(`VehiclePosition for ${pos.tripId} has invalid coordinates.`);
		}
		if (pos.progress < 0 || pos.progress > 1) {
			errors.push(`VehiclePosition for ${pos.tripId} progress must be between 0 and 1.`);
		}
	}

	return { valid: errors.length === 0, errors };
}
