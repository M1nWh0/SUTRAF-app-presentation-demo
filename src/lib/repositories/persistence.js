import { createSeedDataset } from '#lib/data/seed.js';
import { migrateTransportDataset } from '#lib/repositories/migration.js';

export const DATASET_STORAGE_KEY = 'sutraf.dataset.v1';

/**
 * Resolve a Storage-like object safely without touching window during SSR.
 * @param {Storage | null} [customStorage]
 * @returns {Storage | null}
 */
function resolveStorage(customStorage) {
	if (customStorage) return customStorage;
	if (typeof window === 'undefined') return null;
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}

/**
 * Deep clone plain JSON dataset objects safely.
 * @template T
 * @param {T} value
 * @returns {T}
 */
export function cloneDataset(value) {
	return JSON.parse(JSON.stringify(value));
}

/**
 * Load the transport dataset from local persistence, falling back to seed data.
 * Never throws during SSR or when localStorage is corrupted/unavailable.
 * @param {Storage | null} [customStorage]
 * @returns {import('#lib/domain/models.js').TransportDataset}
 */
export function loadDataset(customStorage = null) {
	const nowMs = Date.now();
	const seed = createSeedDataset(nowMs);
	const storage = resolveStorage(customStorage);
	if (!storage) return seed;

	try {
		const raw = storage.getItem(DATASET_STORAGE_KEY);
		if (!raw) {
			saveDataset(seed, storage);
			return seed;
		}
		const parsed = JSON.parse(raw);
		if (
			!parsed ||
			typeof parsed !== 'object' ||
			!Array.isArray(parsed.wilayas) ||
			!Array.isArray(parsed.cities) ||
			!Array.isArray(parsed.urbanLines) ||
			!Array.isArray(parsed.trips)
		) {
			return seed;
		}
		const migrated = migrateTransportDataset(parsed, seed, nowMs);
		if (parsed.version !== migrated.version) {
			saveDataset(migrated, storage);
		}
		return migrated;
	} catch {
		return seed;
	}
}

/**
 * Save dataset snapshot to local persistence.
 * @param {import('#lib/domain/models.js').TransportDataset} dataset
 * @param {Storage | null} [customStorage]
 * @returns {boolean}
 */
export function saveDataset(dataset, customStorage = null) {
	const storage = resolveStorage(customStorage);
	if (!storage) return false;
	try {
		storage.setItem(DATASET_STORAGE_KEY, JSON.stringify(dataset));
		return true;
	} catch {
		return false;
	}
}

/**
 * Clear local edits and restore the original seed dataset.
 * @param {Storage | null} [customStorage]
 * @returns {import('#lib/domain/models.js').TransportDataset}
 */
export function resetDataset(customStorage = null) {
	const seed = createSeedDataset();
	const storage = resolveStorage(customStorage);
	if (storage) {
		try {
			storage.setItem(DATASET_STORAGE_KEY, JSON.stringify(seed));
		} catch {
			// Ignore storage errors in restricted environments.
		}
	}
	return seed;
}
