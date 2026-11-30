import { DATASET_STORAGE_KEY } from '#lib/repositories/persistence.js';
import { transportService } from '#lib/services/transport-service.js';

const browser = typeof window !== 'undefined';

/**
 * Reactive Svelte 5 transport state store backed by transportService + localStorage.
 * SSR-safe: initializes with seed data on the server and syncs on client mount.
 */
class TransportStore {
	/** @type {import('#lib/domain/models.js').TransportDataset} */
	dataset = $state(transportService.getDataset());
	/** @type {boolean} */
	listening = false;

	refresh() {
		this.dataset = transportService.getDataset();
	}

	initBrowserSync() {
		if (!browser) return;
		this.refresh();
		if (this.listening) return;
		this.listening = true;
		window.addEventListener('storage', (event) => {
			if (event.key === DATASET_STORAGE_KEY) {
				this.refresh();
			}
		});
	}

	resetToSeed() {
		this.dataset = transportService.resetToSeed();
	}

	/**
	 * @param {string} tripId
	 * @param {string} boardingStopId
	 */
	setPassengerIntent(tripId, boardingStopId) {
		this.dataset = transportService.setPassengerIntent(tripId, boardingStopId);
	}

	/** @param {string} tripId */
	clearPassengerIntent(tripId) {
		this.dataset = transportService.clearPassengerIntent(tripId);
	}

	/**
	 * @param {string} tripId
	 * @param {import('#lib/domain/models.js').TripStatus} nextStatus
	 */
	transitionTripStatus(tripId, nextStatus) {
		this.dataset = transportService.transitionTripStatus(tripId, nextStatus);
	}

	/**
	 * @param {string} tripId
	 * @param {number} progress
	 */
	setTripProgress(tripId, progress) {
		this.dataset = transportService.setTripProgress(tripId, progress);
	}

	/** @param {number} [step] */
	tickRunningSimulations(step = 0.05) {
		this.dataset = transportService.tickRunningSimulations(step);
	}

	/** @param {Parameters<typeof transportService.saveStop>[0]} input */
	saveStop(input) {
		this.dataset = transportService.saveStop(input);
	}

	/** @param {string} stopId */
	deleteStop(stopId) {
		this.dataset = transportService.deleteStop(stopId);
	}

	/** @param {Parameters<typeof transportService.saveUrbanLine>[0]} input */
	saveUrbanLine(input) {
		this.dataset = transportService.saveUrbanLine(input);
	}

	/** @param {string} lineId */
	deleteUrbanLine(lineId) {
		this.dataset = transportService.deleteUrbanLine(lineId);
	}

	/** @param {Parameters<typeof transportService.saveIntercityRoute>[0]} input */
	saveIntercityRoute(input) {
		this.dataset = transportService.saveIntercityRoute(input);
	}

	/** @param {string} routeId */
	deleteIntercityRoute(routeId) {
		this.dataset = transportService.deleteIntercityRoute(routeId);
	}

	/** @param {Parameters<typeof transportService.saveBus>[0]} input */
	saveBus(input) {
		this.dataset = transportService.saveBus(input);
	}

	/** @param {string} busId */
	deleteBus(busId) {
		this.dataset = transportService.deleteBus(busId);
	}

	/** @param {Parameters<typeof transportService.saveDriver>[0]} input */
	saveDriver(input) {
		this.dataset = transportService.saveDriver(input);
	}

	/** @param {string} driverId */
	deleteDriver(driverId) {
		this.dataset = transportService.deleteDriver(driverId);
	}

	/** @param {Parameters<typeof transportService.saveTrip>[0]} input */
	saveTrip(input) {
		this.dataset = transportService.saveTrip(input);
	}

	/** @param {string} tripId */
	deleteTrip(tripId) {
		this.dataset = transportService.deleteTrip(tripId);
	}
}

export const transportStore = new TransportStore();
