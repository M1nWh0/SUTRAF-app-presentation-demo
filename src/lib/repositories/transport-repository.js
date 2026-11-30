import {
	cloneDataset,
	loadDataset,
	resetDataset,
	saveDataset
} from '#lib/repositories/persistence.js';

/**
 * Create a transport repository backed by localStorage (or custom Storage in tests).
 * @param {Storage | null} [storage]
 */
export function createTransportRepository(storage = null) {
	return {
		/** @returns {import('#lib/domain/models.js').TransportDataset} */
		getAll() {
			return loadDataset(storage);
		},

		/**
		 * Persist a mutated copy produced by an updater function.
		 * @param {(draft: import('#lib/domain/models.js').TransportDataset) => void} updater
		 * @returns {import('#lib/domain/models.js').TransportDataset}
		 */
		update(updater) {
			const draft = cloneDataset(loadDataset(storage));
			updater(draft);
			saveDataset(draft, storage);
			return draft;
		},

		/**
		 * Replace the entire dataset.
		 * @param {import('#lib/domain/models.js').TransportDataset} dataset
		 * @returns {import('#lib/domain/models.js').TransportDataset}
		 */
		replace(dataset) {
			const copy = cloneDataset(dataset);
			saveDataset(copy, storage);
			return copy;
		},

		/** @returns {import('#lib/domain/models.js').TransportDataset} */
		reset() {
			return resetDataset(storage);
		}
	};
}
