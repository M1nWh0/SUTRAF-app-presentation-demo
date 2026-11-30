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

/**
 * Build a MapLibre style specification or external style URL.
 * @returns {string | import('maplibre-gl').StyleSpecification}
 */
export function getMapStyleConfig() {
	const env = /** @type {Record<string, string | undefined>} */ (import.meta.env ?? {});
	if (env.VITE_MAP_STYLE_URL) {
		return env.VITE_MAP_STYLE_URL;
	}

	const tileTemplate = env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

	return {
		version: 8,
		name: 'SUTRAF Configurable OSM Raster',
		sources: {
			'osm-raster': {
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
				source: 'osm-raster',
				minzoom: 0,
				maxzoom: 20
			}
		]
	};
}
