import { describe, expect, it } from 'vitest';
import {
	RASTER_SOURCE_ID,
	classifyMapError,
	getMapStyleConfig,
	getOfflineOverlayStyle
} from '#lib/config/map-config.js';

describe('map-config offline and tile failure separation', () => {
	it('returns an offline-safe overlay style with zero external tile sources when offline', () => {
		const style = getMapStyleConfig({ offline: true });
		expect(typeof style).toBe('object');
		if (typeof style === 'object') {
			expect(style.sources).toEqual({});
			expect(style.layers).toEqual([]);
		}
		expect(getOfflineOverlayStyle().sources).toEqual({});
	});

	it('returns OSM raster source when online and no custom style override is provided', () => {
		const style = getMapStyleConfig({ offline: false, env: {} });
		expect(typeof style).toBe('object');
		if (typeof style === 'object') {
			expect(style.sources[RASTER_SOURCE_ID]).toBeDefined();
		}
	});

	it('downgrades osm-raster tile errors even before initial mapReady to tile-warning without failing map overlays', () => {
		expect(
			classifyMapError({ sourceId: RASTER_SOURCE_ID, error: new Error('Failed') }, false)
		).toBe('tile-warning');
		expect(
			classifyMapError(
				{ error: new Error('https://tile.openstreetmap.org/1/2/3.png failed') },
				false
			)
		).toBe('tile-warning');
	});

	it('returns fatal-fallback only for non-tile initialization errors before mapReady', () => {
		expect(classifyMapError({ error: new Error('WebGL context lost') }, false)).toBe(
			'fatal-fallback'
		);
		expect(classifyMapError({ error: new Error('Minor warning') }, true)).toBe('ignore');
	});
});
