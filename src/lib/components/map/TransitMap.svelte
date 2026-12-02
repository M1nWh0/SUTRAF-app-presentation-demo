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
		classifyMapError,
		getMapStyleConfig,
		isBrowserOnline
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
	 *   bearingDeg?: number,
	 *   status?: string,
	 *   selected?: boolean
	 * }} MapBusFeature
	 *
	 * @typedef {{
	 *   id: string,
	 *   coordinates: [number, number][],
	 *   color?: string,
	 *   selected?: boolean
	 * }} MapRouteFeature
	 */

	/**
	 * @type {{
	 *   routeCoordinates?: [number, number][],
	 *   routes?: MapRouteFeature[],
	 *   routeColor?: string,
	 *   stops?: MapStopFeature[],
	 *   shapingPoints?: [number, number][],
	 *   buses?: MapBusFeature[],
	 *   stopMinZoom?: number,
	 *   heightClass?: string,
	 *   interactivePick?: boolean,
	 *   focusCoordinates?: [number, number] | null,
	 *   focusZoom?: number,
	 *   focusTrigger?: number,
	 *   onstopselect?: (stopId: string, viaLongPress: boolean) => void,
	 *   onbusselect?: (tripId: string, viaLongPress: boolean) => void,
	 *   onmapclick?: (coords: [number, number]) => void
	 * }}
	 */
	let {
		routeCoordinates = [],
		routes = [],
		routeColor = '#15803d',
		stops = [],
		shapingPoints = [],
		buses = [],
		stopMinZoom = URBAN_STOP_MIN_ZOOM,
		heightClass = 'h-[270px]',
		interactivePick = false,
		focusCoordinates = null,
		focusZoom = 13,
		focusTrigger = 0,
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
	let lastRouteSyncKey = '';
	let lastShapingSyncKey = '';
	let lastStopsSyncKey = '';
	let lastBusesSyncKey = '';
	let lastFocusTrigger = 0;
	let usingOfflineStyle = false;
	/** @type {(() => void) | null} */
	let cleanupConnectivityListeners = null;

	/** Build crisp north-pointing white chevron RGBA sprite for bus direction overlays. */
	function createDirectionArrowImage() {
		const size = 24;
		const data = new Uint8Array(size * size * 4);
		// Draw clean upward pointing arrow / triangle within inner pixels
		for (let y = 3; y <= 19; y++) {
			const progress = (y - 3) / 16;
			const halfWidth = progress <= 0.72 ? progress * 8 : (1 - progress) * 4 + 2;
			const cx = 11.5;
			for (let x = 0; x < size; x++) {
				const dx = Math.abs(x - cx);
				if (dx <= halfWidth) {
					const idx = (y * size + x) * 4;
					data[idx] = 255;
					data[idx + 1] = 255;
					data[idx + 2] = 255;
					data[idx + 3] = 245;
				}
			}
		}
		return { width: size, height: size, data };
	}

	function computeGeometrySignature() {
		if (routes.length > 0) {
			return routes
				.map(
					(r) =>
						`${r.id}:${r.coordinates.length}:${r.coordinates[0]?.[0] ?? ''},${r.coordinates[0]?.[1] ?? ''}`
				)
				.join('|');
		}
		return `${routeCoordinates.length}:${routeCoordinates[0]?.join(',') ?? ''}:${routeCoordinates[routeCoordinates.length - 1]?.join(',') ?? ''}`;
	}

	function computeRouteSyncSignature() {
		if (routes.length > 0) {
			return routes
				.map(
					(r) =>
						`${r.id}:${r.selected !== false ? 1 : 0}:${r.color || routeColor}:${r.coordinates.length}:${r.coordinates[0]?.[0] ?? ''},${r.coordinates[0]?.[1] ?? ''}`
				)
				.join('|');
		}
		return `${routeColor}:${routeCoordinates.length}:${routeCoordinates[0]?.join(',') ?? ''}:${routeCoordinates[routeCoordinates.length - 1]?.join(',') ?? ''}`;
	}

	function computeShapingSignature() {
		return shapingPoints.map((c) => `${c[0]},${c[1]}`).join('|');
	}

	function computeStopsSignature() {
		return stops
			.map(
				(s) =>
					`${s.id}:${s.label}:${s.selected ? 1 : 0}:${s.isTerminal ? 1 : 0}:${s.coordinates[0]},${s.coordinates[1]}`
			)
			.join('|');
	}

	function computeBusesSignature() {
		return buses
			.map(
				(b) =>
					`${b.tripId}:${b.label}:${b.status ?? 'Running'}:${b.bearingDeg ?? 0}:${b.selected ? 1 : 0}:${b.coordinates[0]},${b.coordinates[1]}`
			)
			.join('|');
	}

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
		if (routes.length > 0) {
			return {
				type: /** @type {const} */ ('FeatureCollection'),
				features: routes
					.filter((r) => Array.isArray(r.coordinates) && r.coordinates.length >= 2)
					.map((r) => ({
						type: /** @type {const} */ ('Feature'),
						properties: {
							id: r.id,
							color: r.color || routeColor,
							selected: r.selected !== false
						},
						geometry: {
							type: /** @type {const} */ ('LineString'),
							coordinates: r.coordinates
						}
					}))
			};
		}
		if (!routeCoordinates || routeCoordinates.length < 2) {
			return { type: /** @type {const} */ ('FeatureCollection'), features: [] };
		}
		return {
			type: /** @type {const} */ ('FeatureCollection'),
			features: [
				{
					type: /** @type {const} */ ('Feature'),
					properties: { id: 'single-route', color: routeColor, selected: true },
					geometry: {
						type: /** @type {const} */ ('LineString'),
						coordinates: routeCoordinates
					}
				}
			]
		};
	}

	function buildShapingGeoJson() {
		return {
			type: /** @type {const} */ ('FeatureCollection'),
			features: shapingPoints.map((coords, idx) => ({
				type: /** @type {const} */ ('Feature'),
				properties: { index: idx + 1 },
				geometry: {
					type: /** @type {const} */ ('Point'),
					coordinates: coords
				}
			}))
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
					bearing: Number.isFinite(b.bearingDeg) ? Number(b.bearingDeg) : 0,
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
		const routePts = routes.length > 0 ? routes.flatMap((r) => r.coordinates) : routeCoordinates;
		const points = [
			...routePts,
			...shapingPoints,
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

	/**
	 * @param {{ routeSyncKey: string, shapingSyncKey: string, stopsSyncKey: string, busesSyncKey: string }} keys
	 */
	function syncSources({ routeSyncKey, shapingSyncKey, stopsSyncKey, busesSyncKey }) {
		if (!map || !mapReady) return;
		if (routeSyncKey !== lastRouteSyncKey) {
			lastRouteSyncKey = routeSyncKey;
			const routeSrc = map.getSource('sutraf-route');
			if (routeSrc) routeSrc.setData(buildRouteGeoJson());
		}
		if (shapingSyncKey !== lastShapingSyncKey) {
			lastShapingSyncKey = shapingSyncKey;
			const shapingSrc = map.getSource('sutraf-shaping');
			if (shapingSrc) shapingSrc.setData(buildShapingGeoJson());
		}
		if (stopsSyncKey !== lastStopsSyncKey) {
			lastStopsSyncKey = stopsSyncKey;
			const stopsSrc = map.getSource('sutraf-stops');
			if (stopsSrc) stopsSrc.setData(buildStopsGeoJson());
		}
		if (busesSyncKey !== lastBusesSyncKey) {
			lastBusesSyncKey = busesSyncKey;
			const busesSrc = map.getSource('sutraf-buses');
			if (busesSrc) busesSrc.setData(buildBusesGeoJson());
		}
	}

	$effect(() => {
		// Track reactive inputs so overlays update in-place without rebuilding the map.
		const routeKey = computeGeometrySignature();
		const routeSyncKey = computeRouteSyncSignature();
		const shapingSyncKey = computeShapingSignature();
		const stopsSyncKey = computeStopsSignature();
		const busesSyncKey = computeBusesSignature();
		const trigger = focusTrigger;
		const targetCoord = focusCoordinates;
		if (!mapReady) return;
		syncSources({ routeSyncKey, shapingSyncKey, stopsSyncKey, busesSyncKey });
		if (routeKey !== lastRouteKey) {
			lastRouteKey = routeKey;
			fitToContent();
		}
		if (trigger > lastFocusTrigger && targetCoord && map) {
			lastFocusTrigger = trigger;
			map.easeTo({
				center: targetCoord,
				zoom: Math.max(map.getZoom(), focusZoom),
				duration: 450
			});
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
			layers: ['sutraf-buses-circle'].concat(
				map.getLayer('sutraf-buses-arrow') ? ['sutraf-buses-arrow'] : []
			)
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

			const initialPoints = [
				...routes.flatMap((r) => r.coordinates),
				...routeCoordinates,
				...stops.map((s) => s.coordinates),
				...buses.map((b) => b.coordinates)
			];
			const initialCenter = initialPoints[0] ?? DEFAULT_CENTER;

			usingOfflineStyle = !isBrowserOnline();
			if (usingOfflineStyle) {
				tileWarning = true;
			}

			const instance = new maplibre.Map({
				container: containerEl,
				style: getMapStyleConfig({ offline: usingOfflineStyle }),
				center: initialCenter,
				zoom: DEFAULT_ZOOM,
				attributionControl: { compact: true }
			});

			map = instance;

			/** @param {any} targetMap */
			function attachVectorLayers(targetMap) {
				if (!map || map !== targetMap || instance.getSource('sutraf-route')) return;
				try {
					if (!instance.hasImage('sutraf-bus-arrow')) {
						instance.addImage('sutraf-bus-arrow', createDirectionArrowImage());
					}
				} catch {
					// Keep circle rendering gracefully if custom canvas/image unsupported
				}

				instance.addSource('sutraf-route', {
					type: 'geojson',
					data: buildRouteGeoJson()
				});
				instance.addSource('sutraf-shaping', {
					type: 'geojson',
					data: buildShapingGeoJson()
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
					paint: {
						'line-color': '#ffffff',
						'line-width': ['case', ['==', ['get', 'selected'], false], 4.5, 7],
						'line-opacity': ['case', ['==', ['get', 'selected'], false], 0.55, 0.85]
					}
				});

				instance.addLayer({
					id: 'sutraf-route-line',
					type: 'line',
					source: 'sutraf-route',
					layout: { 'line-join': 'round', 'line-cap': 'round' },
					paint: {
						'line-color': ['coalesce', ['get', 'color'], routeColor],
						'line-width': ['case', ['==', ['get', 'selected'], false], 2.75, 4.5],
						'line-opacity': ['case', ['==', ['get', 'selected'], false], 0.45, 0.95]
					}
				});

				instance.addLayer({
					id: 'sutraf-shaping-circle',
					type: 'circle',
					source: 'sutraf-shaping',
					paint: {
						'circle-radius': 5,
						'circle-color': '#f59e0b',
						'circle-stroke-color': '#ffffff',
						'circle-stroke-width': 2
					}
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
						'circle-radius': ['case', ['==', ['get', 'selected'], true], 16, 13],
						'circle-color': [
							'match',
							['get', 'status'],
							'Paused',
							'#d97706',
							'Scheduled',
							'#2563eb',
							'Completed',
							'#64748b',
							'#16a34a'
						],
						'circle-opacity': ['case', ['==', ['get', 'selected'], true], 0.34, 0.2]
					}
				});

				instance.addLayer({
					id: 'sutraf-buses-circle',
					type: 'circle',
					source: 'sutraf-buses',
					paint: {
						'circle-radius': ['case', ['==', ['get', 'selected'], true], 10.5, 8.5],
						'circle-color': [
							'match',
							['get', 'status'],
							'Paused',
							'#d97706',
							'Scheduled',
							'#2563eb',
							'Completed',
							'#475569',
							'#15803d'
						],
						'circle-stroke-color': '#ffffff',
						'circle-stroke-width': 2.5
					}
				});

				if (instance.hasImage('sutraf-bus-arrow')) {
					instance.addLayer({
						id: 'sutraf-buses-arrow',
						type: 'symbol',
						source: 'sutraf-buses',
						layout: {
							'icon-image': 'sutraf-bus-arrow',
							'icon-size': ['case', ['==', ['get', 'selected'], true], 0.62, 0.5],
							'icon-rotate': ['coalesce', ['get', 'bearing'], 0],
							'icon-rotation-alignment': 'map',
							'icon-allow-overlap': true,
							'icon-ignore-placement': true
						}
					});
				}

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
				lastRouteKey = computeGeometrySignature();
				lastRouteSyncKey = computeRouteSyncSignature();
				lastShapingSyncKey = computeShapingSignature();
				lastStopsSyncKey = computeStopsSignature();
				lastBusesSyncKey = computeBusesSignature();
				mapReady = true;
				loading = false;
				fitToContent();
			}

			// Attach vector overlays on style.load so route/bus data renders even when tiles fail/offline.
			instance.on('style.load', () => attachVectorLayers(instance));
			instance.on('load', () => attachVectorLayers(instance));

			const handleOffline = () => {
				tileWarning = true;
			};
			const handleOnline = () => {
				if (usingOfflineStyle && map) {
					usingOfflineStyle = false;
					tileWarning = false;
					map.setStyle(getMapStyleConfig({ offline: false }));
				}
			};
			if (typeof window !== 'undefined') {
				window.addEventListener('offline', handleOffline);
				window.addEventListener('online', handleOnline);
				cleanupConnectivityListeners = () => {
					window.removeEventListener('offline', handleOffline);
					window.removeEventListener('online', handleOnline);
				};
			}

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
				const outcome = classifyMapError(event, mapReady);
				if (outcome === 'tile-warning') {
					tileWarning = true;
					if (!mapReady && instance.isStyleLoaded?.()) {
						attachVectorLayers(instance);
					}
					return;
				}
				if (outcome === 'fatal-fallback') {
					loading = false;
					mapFailed = true;
				}
			});
		} catch {
			loading = false;
			mapFailed = true;
		}
	});

	onDestroy(() => {
		clearLongPress();
		cleanupConnectivityListeners?.();
		cleanupConnectivityListeners = null;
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
