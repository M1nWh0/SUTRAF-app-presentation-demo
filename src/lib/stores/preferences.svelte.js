import { messages } from '#lib/i18n/messages.js';

const browser = typeof window !== 'undefined';

const STORAGE_KEY = 'sutraf.preferences.v1';

/**
 * Safely read persisted preferences in browser only.
 * @returns {{ language?: 'en' | 'ar', selectedWilayaId?: string, selectedCityId?: string, locationStatus?: string }}
 */
function readStoredPreferences() {
	if (!browser) return {};
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		return typeof parsed === 'object' && parsed !== null ? parsed : {};
	} catch {
		return {};
	}
}

/**
 * Persist preferences to localStorage safely.
 * @param {Record<string, any>} data
 */
function writeStoredPreferences(data) {
	if (!browser) return;
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
	} catch {
		// Ignore storage quota or private browsing errors gracefully.
	}
}

/**
 * Apply language and RTL/LTR direction on the document root.
 * @param {'en' | 'ar'} lang
 */
export function applyDocumentDirection(lang) {
	if (!browser) return;
	const dir = lang === 'ar' ? 'rtl' : 'ltr';
	document.documentElement.lang = lang;
	document.documentElement.dir = dir;
}

class PreferencesStore {
	/** @type {'en' | 'ar'} */
	language = $state('en');
	/** @type {string} */
	selectedWilayaId = $state('wilaya-16');
	/** @type {string} */
	selectedCityId = $state('city-algiers-centre');
	/** @type {'prompt' | 'granted' | 'denied' | 'unavailable'} */
	locationStatus = $state('prompt');
	/** @type {boolean} */
	initialized = $state(false);

	init() {
		if (!browser || this.initialized) return;
		const stored = readStoredPreferences();
		if (stored.language === 'ar' || stored.language === 'en') {
			this.language = stored.language;
		} else if (typeof navigator !== 'undefined' && navigator.language?.startsWith('ar')) {
			this.language = 'ar';
		}
		if (typeof stored.selectedWilayaId === 'string') {
			this.selectedWilayaId = stored.selectedWilayaId;
		}
		if (typeof stored.selectedCityId === 'string') {
			this.selectedCityId = stored.selectedCityId;
		}
		if (
			stored.locationStatus === 'prompt' ||
			stored.locationStatus === 'granted' ||
			stored.locationStatus === 'denied' ||
			stored.locationStatus === 'unavailable'
		) {
			this.locationStatus = stored.locationStatus;
		}
		applyDocumentDirection(this.language);
		this.initialized = true;
	}

	/**
	 * @param {'en' | 'ar'} lang
	 */
	setLanguage(lang) {
		this.language = lang === 'ar' ? 'ar' : 'en';
		applyDocumentDirection(this.language);
		this.#persist();
	}

	toggleLanguage() {
		this.setLanguage(this.language === 'en' ? 'ar' : 'en');
	}

	/**
	 * @param {string} wilayaId
	 * @param {string} cityId
	 */
	setArea(wilayaId, cityId) {
		this.selectedWilayaId = wilayaId;
		this.selectedCityId = cityId;
		this.#persist();
	}

	/**
	 * @param {'prompt' | 'granted' | 'denied' | 'unavailable'} status
	 */
	setLocationStatus(status) {
		this.locationStatus = status;
		this.#persist();
	}

	#persist() {
		writeStoredPreferences({
			language: this.language,
			selectedWilayaId: this.selectedWilayaId,
			selectedCityId: this.selectedCityId,
			locationStatus: this.locationStatus
		});
	}
}

export const preferences = new PreferencesStore();

/**
 * Resolve a dot-separated translation key in the active language.
 * Falls back to English, then to the key itself.
 * @param {string} key
 * @returns {string}
 */
export function t(key) {
	const lang = preferences.language === 'ar' ? 'ar' : 'en';
	const lookup = (dict) => {
		let cur = dict;
		for (const part of key.split('.')) {
			if (cur && typeof cur === 'object' && part in cur) {
				cur = cur[part];
			} else {
				return undefined;
			}
		}
		return typeof cur === 'string' ? cur : undefined;
	};
	return lookup(messages[lang]) ?? lookup(messages.en) ?? key;
}

/**
 * Pick localized text from an object with `En`/`Ar` or `en`/`ar` properties.
 * @param {{ nameEn?: string, nameAr?: string, en?: string, ar?: string } | null | undefined} item
 * @returns {string}
 */
export function pickLocalized(item) {
	if (!item) return '';
	if (preferences.language === 'ar') {
		return item.nameAr ?? item.ar ?? item.nameEn ?? item.en ?? '';
	}
	return item.nameEn ?? item.en ?? item.nameAr ?? item.ar ?? '';
}
