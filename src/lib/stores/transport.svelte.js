import { DATASET_STORAGE_KEY } from '#lib/repositories/persistence.js';
import { transportService } from '#lib/services/transport-service.js';

const browser = typeof window !== 'undefined';

/**
 * Reactive Svelte 5 transport state store backed by transportService + localStorage.
 * SSR-safe: initializes with seed data on the server and syncs on client mount.
 */
class TransportStore {
	/**
	 * Raw state avoids wrapping thousands of static OSRM coordinates in deep Svelte proxies;
	 * every mutation replaces `dataset` with a fresh cloned snapshot.
	 * @type {import('#lib/domain/models.js').TransportDataset}
	 */
	dataset = $state.raw(transportService.getDataset());
	/** @type {number} */
	nowMs = $state(Date.now());
	/** @type {boolean} */
	listening = false;
	#liveClockSubscribers = 0;
	/** @type {ReturnType<typeof setInterval> | null} */
	#liveClockInterval = null;

	refresh() {
		this.dataset = transportService.getDataset();
		this.nowMs = Date.now();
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

	/**
	 * Start a lightweight in-memory clock ticker (never writes to localStorage).
	 * Multiple components share one active interval via reference counting.
	 * @param {number} [intervalMs]
	 * @returns {() => void}
	 */
	startLiveClock(intervalMs = 1000) {
		if (!browser) return () => {};
		this.#liveClockSubscribers++;
		this.nowMs = Date.now();
		if (!this.#liveClockInterval) {
			this.#liveClockInterval = setInterval(() => {
				if (typeof document !== 'undefined' && document.hidden) return;
				if (this.dataset.trips.some((tr) => tr.status === 'Running')) {
					this.nowMs = Date.now();
				}
			}, intervalMs);
		}
		return () => {
			this.#liveClockSubscribers = Math.max(0, this.#liveClockSubscribers - 1);
			if (this.#liveClockSubscribers === 0 && this.#liveClockInterval) {
				clearInterval(this.#liveClockInterval);
				this.#liveClockInterval = null;
			}
		};
	}

	resetToSeed() {
		this.dataset = transportService.resetToSeed();
		this.nowMs = Date.now();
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
		this.nowMs = Date.now();
	}

	/** @param {string} tripId */
	resetTripSimulation(tripId) {
		this.dataset = transportService.resetTripSimulation(tripId);
		this.nowMs = Date.now();
	}

	/**
	 * @param {string} tripId
	 * @param {number} speedKmh
	 */
	setTripSpeed(tripId, speedKmh) {
		this.dataset = transportService.setTripSpeed(tripId, speedKmh);
		this.nowMs = Date.now();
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
