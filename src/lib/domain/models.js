/**
 * SUTRAF Domain Model Definitions & Constants (GTFS-inspired, simplified for demo).
 *
 * GeoJSON coordinates always follow [longitude, latitude] order.
 */

export const CURRENT_DATASET_VERSION = 2;

export const TRIP_STATUSES = /** @type {const} */ ([
	'Scheduled',
	'Running',
	'Paused',
	'Completed',
	'Inactive'
]);

export const STOP_KINDS = /** @type {const} */ (['urban', 'intercity', 'hub']);

export const LINE_STATUSES = /** @type {const} */ (['active', 'limited', 'inactive']);
export const GEOMETRY_SOURCES = /** @type {const} */ (['osrm', 'manual', 'schematic']);

export const BUS_STATUSES = /** @type {const} */ (['active', 'maintenance', 'idle']);

/** Allowed state transitions for driver/admin trip control. */
export const VALID_TRIP_TRANSITIONS = /** @type {Record<string, string[]>} */ ({
	Scheduled: ['Running', 'Inactive'],
	Running: ['Paused', 'Completed'],
	Paused: ['Running', 'Completed'],
	Completed: ['Scheduled'],
	Inactive: ['Scheduled']
});

/**
 * @typedef {'Scheduled' | 'Running' | 'Paused' | 'Completed' | 'Inactive'} TripStatus
 * @typedef {'urban' | 'intercity' | 'hub'} StopKind
 * @typedef {[number, number]} LngLat
 *
 * @typedef {{
 *   id: string,
 *   code: string,
 *   nameEn: string,
 *   nameAr: string
 * }} Wilaya
 *
 * @typedef {{
 *   id: string,
 *   wilayaId: string,
 *   nameEn: string,
 *   nameAr: string,
 *   coordinates?: LngLat
 * }} City
 *
 * @typedef {{
 *   id: string,
 *   cityId: string,
 *   wilayaId: string,
 *   nameEn: string,
 *   nameAr: string,
 *   coordinates: LngLat,
 *   kind: StopKind
 * }} Stop
 *
 * @typedef {{
 *   type: 'LineString',
 *   coordinates: LngLat[]
 * }} GeoJsonLineString
 *
 * @typedef {'osrm' | 'manual' | 'schematic'} GeometrySource
 *
 * @typedef {{
 *   id: string,
 *   cityId: string,
 *   wilayaId: string,
 *   code: string,
 *   nameEn: string,
 *   nameAr: string,
 *   color: string,
 *   originLabelEn: string,
 *   originLabelAr: string,
 *   destinationLabelEn: string,
 *   destinationLabelAr: string,
 *   descriptionEn: string,
 *   descriptionAr: string,
 *   stopIds: string[],
 *   geometry: GeoJsonLineString,
 *   geometrySource?: GeometrySource,
 *   shapingPoints?: LngLat[],
 *   status: 'active' | 'limited' | 'inactive',
 *   isSampleDemo?: boolean
 * }} UrbanLine
 *
 * @typedef {{
 *   id: string,
 *   originCityId: string,
 *   destinationCityId: string,
 *   stopIds: string[],
 *   geometry: GeoJsonLineString,
 *   geometrySource?: GeometrySource,
 *   shapingPoints?: LngLat[],
 *   nameEn: string,
 *   nameAr: string,
 *   distanceKm: number,
 *   estimatedDurationMin: number,
 *   isSampleDemo?: boolean
 * }} IntercityRoute
 *
 * @typedef {{
 *   id: string,
 *   label: string,
 *   model: string,
 *   capacity: number,
 *   status: 'active' | 'maintenance' | 'idle',
 *   notes: string
 * }} Bus
 *
 * @typedef {{
 *   id: string,
 *   displayNameEn: string,
 *   displayNameAr: string,
 *   avatar: string,
 *   contactLabel: string,
 *   licenseCategory: string,
 *   assignedTripIds: string[]
 * }} Driver
 *
 * @typedef {{
 *   stopId: string,
 *   plannedArrival: string,
 *   plannedDeparture: string
 * }} StopTime
 *
 * @typedef {{
 *   id: string,
 *   routeType: 'urban' | 'intercity',
 *   routeId: string,
 *   busId: string,
 *   driverId: string,
 *   operatorName: string,
 *   departureTime: string,
 *   stopTimes: StopTime[],
 *   availableSeats: number,
 *   status: TripStatus,
 *   speedKmh: number,
 *   startedAt: string | null,
 *   elapsedBeforeCurrentRunMs: number,
 *   updatedAt: string,
 *   isSampleDemo?: boolean
 * }} Trip
 *
 * @typedef {{
 *   tripId: string,
 *   coordinates: LngLat,
 *   progress: number,
 *   currentStopIndex: number,
 *   updatedAt: string,
 *   isSimulated: true
 * }} VehiclePosition
 *
 * @typedef {{
 *   tripId: string,
 *   boardingStopId: string,
 *   localStatus: 'waiting',
 *   updatedAt: string
 * }} PassengerIntent
 *
 * @typedef {{
 *   version: number,
 *   deletedSeedIds?: string[],
 *   wilayas: Wilaya[],
 *   cities: City[],
 *   stops: Stop[],
 *   urbanLines: UrbanLine[],
 *   intercityRoutes: IntercityRoute[],
 *   buses: Bus[],
 *   drivers: Driver[],
 *   trips: Trip[],
 *   vehiclePositions: VehiclePosition[],
 *   passengerIntents: PassengerIntent[]
 * }} TransportDataset
 */

/**
 * Create a clean GeoJSON LineString from an array of [lng, lat] points.
 * @param {LngLat[]} coordinates
 * @returns {GeoJsonLineString}
 */
export function createLineString(coordinates) {
	return {
		type: 'LineString',
		coordinates: coordinates.map(([lng, lat]) => [Number(lng), Number(lat)])
	};
}

/**
 * Generate a short stable ID with a domain prefix.
 * @param {string} prefix
 * @returns {string}
 */
export function generateEntityId(prefix) {
	const rand = Math.random().toString(36).slice(2, 7);
	return `${prefix}-${Date.now().toString(36)}-${rand}`;
}
