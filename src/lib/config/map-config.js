/**
 * Configurable MapLibre GL JS style and tile source configuration.
 *
 * MapLibre is the rendering engine; the tile/style provider can be replaced via
 * VITE_MAP_STYLE_URL or VITE_MAP_TILE_URL without touching map components.
 * Public OpenStreetMap tiles are used only for controlled demo viewport rendering
 * with required attribution and never bulk-downloaded.
 */

export const DEFAULT_CENTER = /** @type {[number, number]} */ ([3.0588, 36.7538]);
export const DEFAULT_ZOOM = 12;
export const URBAN_STOP_MIN_ZOOM = 11.5;
export const RASTER_SOURCE_ID = 'osm-raster';

/**
 * Safely determine whether the browser reports network connectivity.
 * @returns {boolean}
 */
export function isBrowserOnline() {
	if (typeof navigator === 'undefined') return true;
	return navigator.onLine !== false;
}

/**
 * Offline-safe MapLibre style with zero external network requests.
 * Vector route, stop, and vehicle overlays continue rendering cleanly on top.
 * @returns {import('maplibre-gl').StyleSpecification}
 */
export function getOfflineOverlayStyle() {
	return {
		version: 8,
		name: 'SUTRAF Offline Route Overlay',
		sources: {},
		layers: []
	};
}

/**
 * Build a MapLibre style specification or external style URL.
 * When offline is true, avoids external tile/style requests and returns a pure overlay style.
 * @param {{ offline?: boolean, env?: Record<string, string | undefined> }} [options]
 * @returns {string | import('maplibre-gl').StyleSpecification}
 */
export function getMapStyleConfig(options = {}) {
	const offline = options.offline ?? !isBrowserOnline();
	if (offline) {
		return getOfflineOverlayStyle();
	}

	const env =
		options.env ?? /** @type {Record<string, string | undefined>} */ (import.meta.env ?? {});
	if (env.VITE_MAP_STYLE_URL) {
		return env.VITE_MAP_STYLE_URL;
	}

	const tileTemplate = env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

	return {
		version: 8,
		name: 'SUTRAF Configurable OSM Raster',
		sources: {
			[RASTER_SOURCE_ID]: {
				type: 'raster',
				tiles: [tileTemplate],
				tileSize: 256,
				maxzoom: 19,
				attribution:
					'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
			}
		},
		layers: [
			{
				id: 'osm-raster-layer',
				type: 'raster',
				source: RASTER_SOURCE_ID,
				minzoom: 0,
				maxzoom: 20
			}
		]
	};
}

/**
 * Classify a MapLibre error event so raster tile failures never destroy vector route/bus overlays.
 * @param {any} event
 * @param {boolean} mapReady
 * @returns {'tile-warning' | 'fatal-fallback' | 'ignore'}
 */
export function classifyMapError(event, mapReady) {
	if (event?.sourceId === RASTER_SOURCE_ID) {
		return 'tile-warning';
	}
	const message = String(event?.error?.message ?? event?.message ?? '');
	if (
		/tile\.openstreetmap\.org|Failed to fetch|NetworkError|ERR_INTERNET_DISCONNECTED/i.test(message)
	) {
		return 'tile-warning';
	}
	if (!mapReady && event?.error) {
		return 'fatal-fallback';
	}
	return 'ignore';
}
