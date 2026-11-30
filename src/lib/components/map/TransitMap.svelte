<script>
	import { onDestroy, onMount } from 'svelte';
	import Maximize2Icon from '@lucide/svelte/icons/maximize-2';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import {
		DEFAULT_CENTER,
		DEFAULT_ZOOM,
		URBAN_STOP_MIN_ZOOM,
		getMapStyleConfig
	} from '#lib/config/map-config.js';
	import { computeBounds } from '#lib/domain/geometry.js';
	import { t } from '#lib/stores/preferences.svelte.js';

	/**
	 * @typedef {{
	 *   id: string,
	 *   label: string,
	 *   kind?: string,
	 *   coordinates: [number, number],
	 *   isTerminal?: boolean,
	 *   selected?: boolean
	 * }} MapStopFeature
	 *
	 * @typedef {{
	 *   tripId: string,
	 *   label: string,
	 *   coordinates: [number, number],
	 *   status?: string,
	 *   selected?: boolean
	 * }} MapBusFeature
	 */

	/**
	 * @type {{
	 *   routeCoordinates?: [number, number][],
	 *   routeColor?: string,
	 *   stops?: MapStopFeature[],
	 *   buses?: MapBusFeature[],
	 *   stopMinZoom?: number,
	 *   heightClass?: string,
	 *   interactivePick?: boolean,
	 *   onstopselect?: (stopId: string, viaLongPress: boolean) => void,
	 *   onbusselect?: (tripId: string, viaLongPress: boolean) => void,
	 *   onmapclick?: (coords: [number, number]) => void
	 * }}
	 */
	let {
		routeCoordinates = [],
		routeColor = '#15803d',
		stops = [],
		buses = [],
		stopMinZoom = URBAN_STOP_MIN_ZOOM,
		heightClass = 'h-[270px]',
		interactivePick = false,
		onstopselect = undefined,
		onbusselect = undefined,
		onmapclick = undefined
	} = $props();

	/** @type {HTMLDivElement | null} */
	let containerEl = $state(null);
	/** @type {any} */
	let map = $state(null);
	let mapReady = $state(false);
	let loading = $state(true);
	let mapFailed = $state(false);
	let tileWarning = $state(false);
	let currentZoom = $state(DEFAULT_ZOOM);
	/** @type {ReturnType<typeof setTimeout> | null} */
	let longPressTimer = null;
	let longPressTriggered = false;
	let lastRouteKey = '';

	function supportsWebGL() {
		if (typeof document === 'undefined') return false;
		try {
			const canvas = document.createElement('canvas');
			return Boolean(
				window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl'))
			);
		} catch {
			return false;
		}
	}

	function buildRouteGeoJson() {
		if (!routeCoordinates || routeCoordinates.length < 2) {
			return { type: /** @type {const} */ ('FeatureCollection'), features: [] };
		}
		return {
			type: /** @type {const} */ ('FeatureCollection'),
			features: [
				{
					type: /** @type {const} */ ('Feature'),
					properties: { color: routeColor },
					geometry: {
						type: /** @type {const} */ ('LineString'),
						coordinates: routeCoordinates
					}
				}
			]
		};
	}

	function buildStopsGeoJson() {
		return {
			type: /** @type {const} */ ('FeatureCollection'),
			features: stops.map((s, idx) => ({
				type: /** @type {const} */ ('Feature'),
				properties: {
					id: s.id,
					label: s.label,
					kind: s.kind ?? 'urban',
					isTerminal: Boolean(s.isTerminal || idx === 0 || idx === stops.length - 1),
					selected: Boolean(s.selected)
				},
				geometry: {
					type: /** @type {const} */ ('Point'),
					coordinates: s.coordinates
				}
			}))
		};
	}

	function buildBusesGeoJson() {
		return {
			type: /** @type {const} */ ('FeatureCollection'),
			features: buses.map((b) => ({
				type: /** @type {const} */ ('Feature'),
				properties: {
					tripId: b.tripId,
					label: b.label,
					status: b.status ?? 'Running',
					selected: Boolean(b.selected)
				},
				geometry: {
					type: /** @type {const} */ ('Point'),
					coordinates: b.coordinates
				}
			}))
		};
	}

	function fitToContent() {
		if (!map || !mapReady) return;
		const points = [
			...routeCoordinates,
			...stops.map((s) => s.coordinates),
			...buses.map((b) => b.coordinates)
		];
		const bounds = computeBounds(points);
		if (!bounds) return;
		if (bounds[0][0] === bounds[1][0] && bounds[0][1] === bounds[1][1]) {
			map.easeTo({ center: bounds[0], zoom: Math.max(stopMinZoom + 0.5, 13), duration: 400 });
			return;
		}
		map.fitBounds(bounds, {
			padding: { top: 44, bottom: 44, left: 36, right: 36 },
			maxZoom: 14.5,
			duration: 450
		});
	}

	function syncSources() {
		if (!map || !mapReady) return;
		const routeSrc = map.getSource('sutraf-route');
		const stopsSrc = map.getSource('sutraf-stops');
		const busesSrc = map.getSource('sutraf-buses');
		if (routeSrc) routeSrc.setData(buildRouteGeoJson());
		if (stopsSrc) stopsSrc.setData(buildStopsGeoJson());
		if (busesSrc) busesSrc.setData(buildBusesGeoJson());
		if (map.getLayer('sutraf-route-line')) {
			map.setPaintProperty('sutraf-route-line', 'line-color', routeColor);
		}
	}

	$effect(() => {
		// Track reactive inputs so overlays update in-place without rebuilding the map.
		const routeKey = JSON.stringify(routeCoordinates) + routeColor;
		void stops;
		void buses;
		if (!mapReady) return;
		syncSources();
		if (routeKey !== lastRouteKey) {
			lastRouteKey = routeKey;
			fitToContent();
		}
	});

	function clearLongPress() {
		if (longPressTimer) {
			clearTimeout(longPressTimer);
			longPressTimer = null;
		}
	}

	/**
	 * @param {{ x: number, y: number }} point
	 * @param {boolean} viaLongPress
	 */
	function inspectRenderedFeature(point, viaLongPress) {
		if (!map) return false;
		const busHits = map.queryRenderedFeatures([point.x, point.y], {
			layers: ['sutraf-buses-circle']
		});
		if (busHits.length > 0) {
			const tripId = busHits[0].properties?.tripId;
			if (tripId && onbusselect) {
				onbusselect(tripId, viaLongPress);
				return true;
			}
		}

		const stopHits = map.queryRenderedFeatures([point.x, point.y], {
			layers: ['sutraf-stops-circle', 'sutraf-terminals-circle']
		});
		if (stopHits.length > 0) {
			const stopId = stopHits[0].properties?.id;
			if (stopId && onstopselect) {
				onstopselect(stopId, viaLongPress);
				return true;
			}
		}
		return false;
	}

	onMount(async () => {
		if (!containerEl || !supportsWebGL()) {
			loading = false;
			mapFailed = true;
			return;
		}

		try {
			const [maplibreMod, workerMod] = await Promise.all([
				import('maplibre-gl'),
				import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
				import('maplibre-gl/dist/maplibre-gl.css')
			]);
			const maplibre = /** @type {any} */ (maplibreMod).default ?? maplibreMod;
			const workerUrl = /** @type {any} */ (workerMod)?.default ?? workerMod;
			if (typeof workerUrl === 'string' && typeof maplibre.setWorkerUrl === 'function') {
				maplibre.setWorkerUrl(workerUrl);
			}
			if (!containerEl) return;

			const initialPoints = [...routeCoordinates, ...stops.map((s) => s.coordinates)];
			const initialCenter = initialPoints[0] ?? DEFAULT_CENTER;

			const instance = new maplibre.Map({
				container: containerEl,
				style: getMapStyleConfig(),
				center: initialCenter,
				zoom: DEFAULT_ZOOM,
				attributionControl: { compact: true }
			});

			map = instance;

			instance.on('load', () => {
				if (!map) return;
				instance.addSource('sutraf-route', {
					type: 'geojson',
					data: buildRouteGeoJson()
				});
				instance.addSource('sutraf-stops', {
					type: 'geojson',
					data: buildStopsGeoJson()
				});
				instance.addSource('sutraf-buses', {
					type: 'geojson',
					data: buildBusesGeoJson()
				});

				instance.addLayer({
					id: 'sutraf-route-casing',
					type: 'line',
					source: 'sutraf-route',
					layout: { 'line-join': 'round', 'line-cap': 'round' },
					paint: { 'line-color': '#ffffff', 'line-width': 7, 'line-opacity': 0.85 }
				});

				instance.addLayer({
					id: 'sutraf-route-line',
					type: 'line',
					source: 'sutraf-route',
					layout: { 'line-join': 'round', 'line-cap': 'round' },
					paint: { 'line-color': routeColor, 'line-width': 4.5, 'line-opacity': 0.95 }
				});

				// Terminal dots visible at low zoom while hiding dense intermediate stops.
				instance.addLayer({
					id: 'sutraf-terminals-circle',
					type: 'circle',
					source: 'sutraf-stops',
					maxzoom: stopMinZoom,
					filter: ['==', ['get', 'isTerminal'], true],
					paint: {
						'circle-radius': 5.5,
						'circle-color': '#ffffff',
						'circle-stroke-color': '#15803d',
						'circle-stroke-width': 2.5
					}
				});

				// Individual stop circles appear only once sufficiently zoomed in.
				instance.addLayer({
					id: 'sutraf-stops-circle',
					type: 'circle',
					source: 'sutraf-stops',
					minzoom: stopMinZoom,
					paint: {
						'circle-radius': ['case', ['==', ['get', 'selected'], true], 7.5, 5.5],
						'circle-color': ['case', ['==', ['get', 'selected'], true], '#15803d', '#ffffff'],
						'circle-stroke-color': '#14532d',
						'circle-stroke-width': 2
					}
				});

				instance.addLayer({
					id: 'sutraf-stops-label',
					type: 'symbol',
					source: 'sutraf-stops',
					minzoom: stopMinZoom + 0.4,
					layout: {
						'text-field': ['get', 'label'],
						'text-size': 11,
						'text-offset': [0, 1.2],
						'text-anchor': 'top',
						'text-max-width': 10
					},
					paint: {
						'text-color': '#111827',
						'text-halo-color': '#ffffff',
						'text-halo-width': 1.5
					}
				});

				instance.addLayer({
					id: 'sutraf-buses-halo',
					type: 'circle',
					source: 'sutraf-buses',
					paint: {
						'circle-radius': 13,
						'circle-color': '#16a34a',
						'circle-opacity': 0.22
					}
				});

				instance.addLayer({
					id: 'sutraf-buses-circle',
					type: 'circle',
					source: 'sutraf-buses',
					paint: {
						'circle-radius': ['case', ['==', ['get', 'selected'], true], 9.5, 8],
						'circle-color': ['case', ['==', ['get', 'status'], 'Paused'], '#d97706', '#15803d'],
						'circle-stroke-color': '#ffffff',
						'circle-stroke-width': 2.5
					}
				});

				instance.addLayer({
					id: 'sutraf-buses-label',
					type: 'symbol',
					source: 'sutraf-buses',
					layout: {
						'text-field': ['get', 'label'],
						'text-size': 10.5,
						'text-offset': [0, -1.5],
						'text-anchor': 'bottom'
					},
					paint: {
						'text-color': '#052e16',
						'text-halo-color': '#ffffff',
						'text-halo-width': 1.5
					}
				});

				currentZoom = instance.getZoom();
				mapReady = true;
				loading = false;
				lastRouteKey = JSON.stringify(routeCoordinates) + routeColor;
				fitToContent();
			});

			instance.on('zoom', () => {
				currentZoom = instance.getZoom();
			});

			instance.on('click', (e) => {
				if (longPressTriggered) {
					longPressTriggered = false;
					return;
				}
				const hit = inspectRenderedFeature(e.point, false);
				if (!hit && interactivePick && onmapclick) {
					onmapclick([Number(e.lngLat.lng.toFixed(5)), Number(e.lngLat.lat.toFixed(5))]);
				}
			});

			for (const layer of [
				'sutraf-buses-circle',
				'sutraf-stops-circle',
				'sutraf-terminals-circle'
			]) {
				instance.on('mouseenter', layer, () => {
					instance.getCanvas().style.cursor = 'pointer';
				});
				instance.on('mouseleave', layer, () => {
					instance.getCanvas().style.cursor = interactivePick ? 'crosshair' : '';
				});
			}

			instance.on('mousedown', (e) => {
				clearLongPress();
				longPressTriggered = false;
				longPressTimer = setTimeout(() => {
					if (inspectRenderedFeature(e.point, true)) {
						longPressTriggered = true;
					}
				}, 500);
			});

			instance.on('mouseup', clearLongPress);
			instance.on('dragstart', clearLongPress);

			instance.on('touchstart', (e) => {
				clearLongPress();
				longPressTriggered = false;
				if (!e.point) return;
				const point = e.point;
				longPressTimer = setTimeout(() => {
					if (inspectRenderedFeature(point, true)) {
						longPressTriggered = true;
					}
				}, 500);
			});

			instance.on('touchend', clearLongPress);
			instance.on('touchmove', clearLongPress);

			instance.on('error', (event) => {
				// Only trigger full fallback if MapLibre fails before initial load (e.g. WebGL/style failure).
				if (!mapReady && event?.error) {
					loading = false;
					mapFailed = true;
					return;
				}
				if (event?.sourceId === 'osm-raster') {
					tileWarning = true;
				}
			});
		} catch {
			loading = false;
			mapFailed = true;
		}
	});

	onDestroy(() => {
		clearLongPress();
		if (map) {
			map.remove();
			map = null;
		}
		mapReady = false;
	});
</script>

<div class={['relative w-full overflow-hidden rounded-2xl border bg-muted', heightClass]}>
	{#if mapFailed}
		<div class="flex h-full items-center justify-center p-4">
			<StateNotice
				kind="error"
				title={t('urban.mapFallbackTitle')}
				description={t('urban.mapFallbackDesc')}
			/>
		</div>
	{:else}
		<div
			bind:this={containerEl}
			class={['h-full w-full', interactivePick ? 'cursor-crosshair' : '']}
			aria-label="Interactive transport map"
		></div>

		{#if loading}
			<div
				class="absolute inset-0 z-10 flex items-center justify-center bg-background/85 backdrop-blur-xs"
			>
				<StateNotice kind="loading" title={t('urban.mapLoading')} />
			</div>
		{/if}

		{#if mapReady}
			<div class="absolute end-2.5 top-2.5 z-10 flex flex-col gap-1">
				<Button
					type="button"
					variant="secondary"
					size="icon-xs"
					class="shadow-sm"
					onclick={() => map?.zoomIn()}
					aria-label="Zoom in"
					title="Zoom in"
				>
					<PlusIcon class="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="secondary"
					size="icon-xs"
					class="shadow-sm"
					onclick={() => map?.zoomOut()}
					aria-label="Zoom out"
					title="Zoom out"
				>
					<MinusIcon class="size-3.5" />
				</Button>
				<Button
					type="button"
					variant="secondary"
					size="icon-xs"
					class="shadow-sm"
					onclick={fitToContent}
					aria-label={t('urban.fitRoute')}
					title={t('urban.fitRoute')}
				>
					<Maximize2Icon class="size-3.5" />
				</Button>
			</div>

			{#if tileWarning}
				<div class="pointer-events-none absolute start-2.5 top-2.5 z-10 max-w-[78%]">
					<Badge
						variant="secondary"
						class="bg-background/90 text-[10px] whitespace-normal shadow-xs"
					>
						{t('urban.tileOfflineNote')}
					</Badge>
				</div>
			{:else if currentZoom < stopMinZoom && stops.length > 2}
				<div class="pointer-events-none absolute start-2.5 top-2.5 z-10">
					<Badge variant="secondary" class="bg-background/90 text-[10px] shadow-xs">
						{t('urban.zoomStopsHint')}
					</Badge>
				</div>
			{/if}
		{/if}
	{/if}
</div>
