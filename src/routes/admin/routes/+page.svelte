<script>
	import PlusIcon from '@lucide/svelte/icons/plus';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
	import RouteIcon from '@lucide/svelte/icons/route';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import XIcon from '@lucide/svelte/icons/x';
	import TransitMap from '#lib/components/map/TransitMap.svelte';
	import AdminPageHeader from '#lib/components/shell/AdminPageHeader.svelte';
	import ConfirmDialog from '#lib/components/shell/ConfirmDialog.svelte';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { measurePolyline } from '#lib/domain/geometry.js';
	import { createLineString } from '#lib/domain/models.js';
	import {
		buildSchematicRouteFallback,
		buildWaypointsWithShaping,
		fetchOsrmRoute
	} from '#lib/services/routing-service.js';
	import { pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	const selectClass =
		'flex h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-xs shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

	let activeTab = $state('urban');
	let formError = $state('');
	let formWarning = $state('');
	let formSuccess = $state('');
	let generatingOsrm = $state(false);

	// Confirmation state for destructive deletes
	let confirmOpen = $state(false);
	let pendingDelete = $state(
		/** @type {{ kind: 'urban' | 'intercity' | 'stop', id: string } | null} */ (null)
	);

	// --- Urban line editor state ---
	let editingUrban = $state(false);
	let urbanId = $state('');
	let urbanCode = $state('');
	let urbanNameEn = $state('');
	let urbanNameAr = $state('');
	let urbanWilayaId = $state('wilaya-16');
	let urbanCityId = $state('city-algiers-centre');
	let urbanOriginEn = $state('');
	let urbanOriginAr = $state('');
	let urbanDestEn = $state('');
	let urbanDestAr = $state('');
	let urbanColor = $state('#15803d');
	let urbanStatus = $state(/** @type {'active' | 'limited' | 'inactive'} */ ('active'));
	let urbanDescEn = $state('');
	let urbanStopIds = $state(/** @type {string[]} */ ([]));
	let urbanShapingPoints = $state(/** @type {[number, number][]} */ ([]));
	let urbanGeometryCoords = $state(/** @type {[number, number][]} */ ([]));
	let urbanGeometrySource = $state(/** @type {'osrm' | 'manual' | 'schematic'} */ ('schematic'));
	let urbanAddStopId = $state('');

	// --- Intercity route editor state ---
	let editingIc = $state(false);
	let icId = $state('');
	let icNameEn = $state('');
	let icNameAr = $state('');
	let icOriginCityId = $state('city-algiers-centre');
	let icDestCityId = $state('city-oran-centre');
	let icDistanceKm = $state('200');
	let icDurationMin = $state('180');
	let icStopIds = $state(/** @type {string[]} */ ([]));
	let icShapingPoints = $state(/** @type {[number, number][]} */ ([]));
	let icGeometryCoords = $state(/** @type {[number, number][]} */ ([]));
	let icGeometrySource = $state(/** @type {'osrm' | 'manual' | 'schematic'} */ ('schematic'));
	let icAddStopId = $state('');

	// --- Stop editor state ---
	let editingStop = $state(false);
	let stopId = $state('');
	let stopNameEn = $state('');
	let stopNameAr = $state('');
	let stopWilayaId = $state('wilaya-16');
	let stopCityId = $state('city-algiers-centre');
	let stopKind = $state(/** @type {'urban' | 'intercity' | 'hub'} */ ('urban'));
	let stopLng = $state('3.0588');
	let stopLat = $state('36.7538');

	let stopMap = $derived(new Map(transportStore.dataset.stops.map((s) => [s.id, s])));
	let cityMap = $derived(new Map(transportStore.dataset.cities.map((c) => [c.id, c])));

	let urbanCities = $derived(
		transportStore.dataset.cities.filter((c) => c.wilayaId === urbanWilayaId)
	);
	let stopCities = $derived(
		transportStore.dataset.cities.filter((c) => c.wilayaId === stopWilayaId)
	);

	let urbanStopObjects = $derived(
		/** @type {import('#lib/domain/models.js').Stop[]} */ (
			urbanStopIds.map((id) => stopMap.get(id)).filter(Boolean)
		)
	);
	let icStopObjects = $derived(
		/** @type {import('#lib/domain/models.js').Stop[]} */ (
			icStopIds.map((id) => stopMap.get(id)).filter(Boolean)
		)
	);

	let urbanMeasuredKm = $derived(Number(measurePolyline(urbanGeometryCoords).totalKm.toFixed(1)));
	let icMeasuredKm = $derived(Number(measurePolyline(icGeometryCoords).totalKm.toFixed(1)));

	function clearFeedback() {
		formError = '';
		formWarning = '';
		formSuccess = '';
	}

	/** @param {string | undefined} source */
	function sourceBadgeLabel(source) {
		if (source === 'osrm') return t('urban.geometryOsrm');
		if (source === 'manual') return t('urban.geometryManual');
		return t('urban.geometrySchematic');
	}

	/**
	 * @param {string[]} list
	 * @param {number} index
	 * @param {-1 | 1} dir
	 */
	function moveItem(list, index, dir) {
		const target = index + dir;
		if (target < 0 || target >= list.length) return list;
		const copy = [...list];
		const [item] = copy.splice(index, 1);
		copy.splice(target, 0, item);
		return copy;
	}

	/**
	 * @param {string[]} stopIds
	 */
	function getStopCoords(stopIds) {
		return /** @type {[number, number][]} */ (
			stopIds.map((id) => stopMap.get(id)?.coordinates).filter(Boolean)
		);
	}

	// --- Urban Line actions ---
	function startNewUrbanLine() {
		clearFeedback();
		editingUrban = true;
		urbanId = '';
		urbanCode = '';
		urbanNameEn = '';
		urbanNameAr = '';
		urbanWilayaId = 'wilaya-16';
		urbanCityId = 'city-algiers-centre';
		urbanOriginEn = '';
		urbanOriginAr = '';
		urbanDestEn = '';
		urbanDestAr = '';
		urbanColor = '#15803d';
		urbanStatus = 'active';
		urbanDescEn = '';
		urbanStopIds = [];
		urbanShapingPoints = [];
		urbanGeometryCoords = [];
		urbanGeometrySource = 'schematic';
		urbanAddStopId = transportStore.dataset.stops[0]?.id ?? '';
	}

	/** @param {import('#lib/domain/models.js').UrbanLine} line */
	function startEditUrbanLine(line) {
		clearFeedback();
		editingUrban = true;
		urbanId = line.id;
		urbanCode = line.code;
		urbanNameEn = line.nameEn;
		urbanNameAr = line.nameAr;
		urbanWilayaId = line.wilayaId;
		urbanCityId = line.cityId;
		urbanOriginEn = line.originLabelEn;
		urbanOriginAr = line.originLabelAr;
		urbanDestEn = line.destinationLabelEn;
		urbanDestAr = line.destinationLabelAr;
		urbanColor = line.color;
		urbanStatus = line.status;
		urbanDescEn = line.descriptionEn;
		urbanStopIds = [...line.stopIds];
		urbanShapingPoints = (line.shapingPoints ?? []).map(([lng, lat]) => [lng, lat]);
		urbanGeometryCoords = line.geometry.coordinates.map(([lng, lat]) => [lng, lat]);
		urbanGeometrySource = line.geometrySource || 'schematic';
		urbanAddStopId = transportStore.dataset.stops[0]?.id ?? '';
	}

	function syncUrbanSchematic() {
		clearFeedback();
		const waypoints = buildWaypointsWithShaping(getStopCoords(urbanStopIds), urbanShapingPoints);
		if (waypoints.length < 2) {
			formError = 'Add at least 2 ordered stops first.';
			return;
		}
		const fallback = buildSchematicRouteFallback(waypoints);
		urbanGeometryCoords = fallback.geometry.coordinates;
		urbanGeometrySource = 'schematic';
	}

	async function generateUrbanOsrm() {
		clearFeedback();
		const waypoints = buildWaypointsWithShaping(getStopCoords(urbanStopIds), urbanShapingPoints);
		if (waypoints.length < 2) {
			formError = 'Add at least 2 ordered stops before generating an OSRM route.';
			return;
		}
		generatingOsrm = true;
		try {
			const res = await fetchOsrmRoute(waypoints);
			if (res.ok) {
				urbanGeometryCoords = res.geometry.coordinates;
				urbanGeometrySource = 'osrm';
				formSuccess = t('admin.osrmSuccessNote');
			} else {
				const fallback = buildSchematicRouteFallback(waypoints);
				urbanGeometryCoords = fallback.geometry.coordinates;
				urbanGeometrySource = 'schematic';
				formWarning = t('admin.osrmFailedFallback');
			}
		} finally {
			generatingOsrm = false;
		}
	}

	/** @param {[number, number]} coords */
	function addUrbanShapingPoint(coords) {
		urbanShapingPoints = [...urbanShapingPoints, coords];
		const waypoints = buildWaypointsWithShaping(getStopCoords(urbanStopIds), urbanShapingPoints);
		if (waypoints.length >= 2 && urbanGeometrySource !== 'osrm') {
			urbanGeometryCoords = waypoints;
			urbanGeometrySource = 'schematic';
		}
	}

	function clearUrbanShapingPoints() {
		urbanShapingPoints = [];
		const stopCoords = getStopCoords(urbanStopIds);
		if (stopCoords.length >= 2 && urbanGeometrySource !== 'osrm') {
			urbanGeometryCoords = stopCoords;
			urbanGeometrySource = 'schematic';
		}
	}

	function handleSaveUrbanLine(e) {
		e.preventDefault();
		clearFeedback();
		try {
			const waypoints = buildWaypointsWithShaping(getStopCoords(urbanStopIds), urbanShapingPoints);
			const coords = urbanGeometryCoords.length >= 2 ? urbanGeometryCoords : waypoints;

			transportStore.saveUrbanLine({
				id: urbanId || undefined,
				wilayaId: urbanWilayaId,
				cityId: urbanCityId,
				code: urbanCode.trim(),
				nameEn: urbanNameEn.trim(),
				nameAr: urbanNameAr.trim() || urbanNameEn.trim(),
				color: urbanColor,
				originLabelEn: urbanOriginEn.trim() || 'Origin',
				originLabelAr: urbanOriginAr.trim() || urbanOriginEn.trim() || 'البداية',
				destinationLabelEn: urbanDestEn.trim() || 'Destination',
				destinationLabelAr: urbanDestAr.trim() || urbanDestEn.trim() || 'النهاية',
				descriptionEn: urbanDescEn.trim() || 'Admin-created sample line.',
				descriptionAr: urbanDescEn.trim() || 'خط تجريبي مضاف من الإدارة.',
				stopIds: urbanStopIds,
				shapingPoints: urbanShapingPoints,
				geometrySource: urbanGeometryCoords.length >= 2 ? urbanGeometrySource : 'schematic',
				geometry: createLineString(/** @type {[number, number][]} */ (coords)),
				status: urbanStatus
			});
			editingUrban = false;
			formSuccess = t('admin.savedNotice');
		} catch (err) {
			formError = err instanceof Error ? err.message : 'Unable to save line.';
		}
	}

	// --- Intercity Route actions ---
	function startNewIcRoute() {
		clearFeedback();
		editingIc = true;
		icId = '';
		icNameEn = '';
		icNameAr = '';
		icOriginCityId = 'city-algiers-centre';
		icDestCityId = 'city-oran-centre';
		icDistanceKm = '200';
		icDurationMin = '180';
		icStopIds = [];
		icShapingPoints = [];
		icGeometryCoords = [];
		icGeometrySource = 'schematic';
		icAddStopId = transportStore.dataset.stops[0]?.id ?? '';
	}

	/** @param {import('#lib/domain/models.js').IntercityRoute} route */
	function startEditIcRoute(route) {
		clearFeedback();
		editingIc = true;
		icId = route.id;
		icNameEn = route.nameEn;
		icNameAr = route.nameAr;
		icOriginCityId = route.originCityId;
		icDestCityId = route.destinationCityId;
		icDistanceKm = String(route.distanceKm);
		icDurationMin = String(route.estimatedDurationMin);
		icStopIds = [...route.stopIds];
		icShapingPoints = (route.shapingPoints ?? []).map(([lng, lat]) => [lng, lat]);
		icGeometryCoords = route.geometry.coordinates.map(([lng, lat]) => [lng, lat]);
		icGeometrySource = route.geometrySource || 'schematic';
		icAddStopId = transportStore.dataset.stops[0]?.id ?? '';
	}

	function syncIcSchematic() {
		clearFeedback();
		const waypoints = buildWaypointsWithShaping(getStopCoords(icStopIds), icShapingPoints);
		if (waypoints.length < 2) {
			formError = 'Add at least 2 ordered stops first.';
			return;
		}
		const fallback = buildSchematicRouteFallback(waypoints);
		icGeometryCoords = fallback.geometry.coordinates;
		icGeometrySource = 'schematic';
		if (fallback.distanceKm > 0) {
			icDistanceKm = String(Math.round(fallback.distanceKm));
		}
	}

	async function generateIcOsrm() {
		clearFeedback();
		const waypoints = buildWaypointsWithShaping(getStopCoords(icStopIds), icShapingPoints);
		if (waypoints.length < 2) {
			formError = 'Add at least 2 ordered stops before generating an OSRM route.';
			return;
		}
		generatingOsrm = true;
		try {
			const res = await fetchOsrmRoute(waypoints);
			if (res.ok) {
				icGeometryCoords = res.geometry.coordinates;
				icGeometrySource = 'osrm';
				icDistanceKm = String(Math.round(res.distanceKm));
				icDurationMin = String(res.durationMin);
				formSuccess = t('admin.osrmSuccessNote');
			} else {
				const fallback = buildSchematicRouteFallback(waypoints);
				icGeometryCoords = fallback.geometry.coordinates;
				icGeometrySource = 'schematic';
				formWarning = t('admin.osrmFailedFallback');
			}
		} finally {
			generatingOsrm = false;
		}
	}

	/** @param {[number, number]} coords */
	function addIcShapingPoint(coords) {
		icShapingPoints = [...icShapingPoints, coords];
		const waypoints = buildWaypointsWithShaping(getStopCoords(icStopIds), icShapingPoints);
		if (waypoints.length >= 2 && icGeometrySource !== 'osrm') {
			icGeometryCoords = waypoints;
			icGeometrySource = 'schematic';
		}
	}

	function clearIcShapingPoints() {
		icShapingPoints = [];
		const stopCoords = getStopCoords(icStopIds);
		if (stopCoords.length >= 2 && icGeometrySource !== 'osrm') {
			icGeometryCoords = stopCoords;
			icGeometrySource = 'schematic';
		}
	}

	function handleSaveIcRoute(e) {
		e.preventDefault();
		clearFeedback();
		try {
			const waypoints = buildWaypointsWithShaping(getStopCoords(icStopIds), icShapingPoints);
			const coords = icGeometryCoords.length >= 2 ? icGeometryCoords : waypoints;

			transportStore.saveIntercityRoute({
				id: icId || undefined,
				originCityId: icOriginCityId,
				destinationCityId: icDestCityId,
				nameEn: icNameEn.trim(),
				nameAr: icNameAr.trim() || icNameEn.trim(),
				distanceKm: Number(icDistanceKm) || Math.max(1, Math.round(icMeasuredKm)) || 100,
				estimatedDurationMin: Number(icDurationMin) || 90,
				stopIds: icStopIds,
				shapingPoints: icShapingPoints,
				geometrySource: icGeometryCoords.length >= 2 ? icGeometrySource : 'schematic',
				geometry: createLineString(/** @type {[number, number][]} */ (coords))
			});
			editingIc = false;
			formSuccess = t('admin.savedNotice');
		} catch (err) {
			formError = err instanceof Error ? err.message : 'Unable to save intercity route.';
		}
	}

	// --- Stop actions ---
	function startNewStop() {
		clearFeedback();
		editingStop = true;
		stopId = '';
		stopNameEn = '';
		stopNameAr = '';
		stopWilayaId = 'wilaya-16';
		stopCityId = 'city-algiers-centre';
		stopKind = 'urban';
		stopLng = '3.0588';
		stopLat = '36.7538';
	}

	/** @param {import('#lib/domain/models.js').Stop} stop */
	function startEditStop(stop) {
		clearFeedback();
		editingStop = true;
		stopId = stop.id;
		stopNameEn = stop.nameEn;
		stopNameAr = stop.nameAr;
		stopWilayaId = stop.wilayaId;
		stopCityId = stop.cityId;
		stopKind = stop.kind;
		stopLng = String(stop.coordinates[0]);
		stopLat = String(stop.coordinates[1]);
	}

	function handleSaveStop(e) {
		e.preventDefault();
		clearFeedback();
		try {
			transportStore.saveStop({
				id: stopId || undefined,
				wilayaId: stopWilayaId,
				cityId: stopCityId,
				nameEn: stopNameEn.trim(),
				nameAr: stopNameAr.trim() || stopNameEn.trim(),
				kind: stopKind,
				coordinates: [Number(stopLng), Number(stopLat)]
			});
			editingStop = false;
			formSuccess = t('admin.savedNotice');
		} catch (err) {
			formError = err instanceof Error ? err.message : 'Unable to save stop.';
		}
	}

	/**
	 * @param {'urban' | 'intercity' | 'stop'} kind
	 * @param {string} id
	 */
	function requestDelete(kind, id) {
		clearFeedback();
		pendingDelete = { kind, id };
		confirmOpen = true;
	}

	function confirmDelete() {
		if (!pendingDelete) return;
		try {
			if (pendingDelete.kind === 'urban') {
				transportStore.deleteUrbanLine(pendingDelete.id);
			} else if (pendingDelete.kind === 'intercity') {
				transportStore.deleteIntercityRoute(pendingDelete.id);
			} else if (pendingDelete.kind === 'stop') {
				transportStore.deleteStop(pendingDelete.id);
			}
			formSuccess = t('admin.savedNotice');
		} catch (err) {
			formError = err instanceof Error ? err.message : 'Delete failed.';
		}
		pendingDelete = null;
	}
</script>

<div class="space-y-4">
	<AdminPageHeader title={t('admin.routesTitle')} subtitle={t('admin.overviewSubtitle')} />

	{#if formError}
		<p
			role="alert"
			class="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium break-words text-destructive"
		>
			{formError}
		</p>
	{/if}
	{#if formWarning}
		<p
			role="status"
			class="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs font-medium break-words text-amber-800 dark:text-amber-300"
		>
			{formWarning}
		</p>
	{/if}
	{#if formSuccess}
		<p
			role="status"
			class="rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs font-medium break-words text-primary"
		>
			{formSuccess}
		</p>
	{/if}

	<Tabs.Root bind:value={activeTab}>
		<Tabs.List class="grid w-full grid-cols-3">
			<Tabs.Trigger value="urban" class="min-w-0 px-1.5 text-[11px] sm:text-xs">
				<span class="truncate">{t('admin.tabUrban')}</span>
			</Tabs.Trigger>
			<Tabs.Trigger value="intercity" class="min-w-0 px-1.5 text-[11px] sm:text-xs">
				<span class="truncate">{t('admin.tabIntercity')}</span>
			</Tabs.Trigger>
			<Tabs.Trigger value="stops" class="min-w-0 px-1.5 text-[11px] sm:text-xs">
				<span class="truncate">{t('admin.tabStops')}</span>
			</Tabs.Trigger>
		</Tabs.List>

		<!-- URBAN LINES TAB -->
		<Tabs.Content value="urban" class="space-y-3 pt-3">
			{#if editingUrban}
				<Card.Root>
					<Card.Content class="py-4">
						<form onsubmit={handleSaveUrbanLine} class="space-y-3.5 text-xs">
							<div class="grid grid-cols-2 gap-2.5">
								<div class="min-w-0 space-y-1">
									<Label for="urban-code" class="text-[11px]">{t('admin.lineCode')}</Label>
									<Input
										id="urban-code"
										bind:value={urbanCode}
										placeholder="S9"
										class="h-9 text-xs"
										required
									/>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="urban-color" class="text-[11px]">{t('admin.colorLabel')}</Label>
									<input
										id="urban-color"
										type="color"
										bind:value={urbanColor}
										class="h-9 w-full rounded-md border border-input bg-background px-1"
									/>
								</div>
							</div>

							<div class="space-y-1">
								<Label for="urban-name-en" class="text-[11px]">{t('admin.nameEn')}</Label>
								<Input
									id="urban-name-en"
									bind:value={urbanNameEn}
									placeholder="Sample Line Name"
									class="h-9 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label for="urban-name-ar" class="text-[11px]">{t('admin.nameAr')}</Label>
								<Input
									id="urban-name-ar"
									bind:value={urbanNameAr}
									placeholder="اسم الخط"
									class="h-9 text-xs"
								/>
							</div>

							<div class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
								<div class="min-w-0 space-y-1">
									<Label for="urban-wilaya" class="text-[11px]">{t('admin.wilayaLabel')}</Label>
									<select
										id="urban-wilaya"
										bind:value={urbanWilayaId}
										onchange={() => {
											const first = transportStore.dataset.cities.find(
												(c) => c.wilayaId === urbanWilayaId
											);
											urbanCityId = first?.id ?? '';
										}}
										class={selectClass}
									>
										{#each transportStore.dataset.wilayas as w (w.id)}
											<option value={w.id}>{w.code} · {pickLocalized(w)}</option>
										{/each}
									</select>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="urban-city" class="text-[11px]">{t('admin.cityLabel')}</Label>
									<select id="urban-city" bind:value={urbanCityId} class={selectClass}>
										{#each urbanCities as c (c.id)}
											<option value={c.id}>{pickLocalized(c)}</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
								<div class="min-w-0 space-y-1">
									<Label for="urban-origin" class="text-[11px]">{t('admin.originLabel')}</Label>
									<Input
										id="urban-origin"
										bind:value={urbanOriginEn}
										placeholder="Origin"
										class="h-9 text-xs"
									/>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="urban-dest" class="text-[11px]">{t('admin.destinationLabel')}</Label>
									<Input
										id="urban-dest"
										bind:value={urbanDestEn}
										placeholder="Destination"
										class="h-9 text-xs"
									/>
								</div>
							</div>

							<div class="space-y-1">
								<Label for="urban-status" class="text-[11px]">{t('admin.statusLabel')}</Label>
								<select id="urban-status" bind:value={urbanStatus} class={selectClass}>
									<option value="active">active</option>
									<option value="limited">limited</option>
									<option value="inactive">inactive</option>
								</select>
							</div>

							<!-- 1. Ordered Bus Stops -->
							<div class="space-y-2 rounded-xl border p-3">
								<Label for="urban-add-stop" class="block text-xs font-semibold">
									1. {t('admin.orderedStopsTitle')} ({urbanStopIds.length})
								</Label>
								<div class="flex gap-1.5">
									<select
										id="urban-add-stop"
										bind:value={urbanAddStopId}
										aria-label={t('admin.addStopToRoute')}
										class="{selectClass} flex-1"
									>
										{#each transportStore.dataset.stops as s (s.id)}
											<option value={s.id}>{pickLocalized(s)}</option>
										{/each}
									</select>
									<Button
										type="button"
										size="sm"
										variant="outline"
										class="h-9 min-w-9 shrink-0"
										aria-label={t('admin.addStopToRoute')}
										title={t('admin.addStopToRoute')}
										onclick={() => {
											if (urbanAddStopId && !urbanStopIds.includes(urbanAddStopId)) {
												urbanStopIds = [...urbanStopIds, urbanAddStopId];
											}
										}}
									>
										<PlusIcon class="size-4" />
									</Button>
								</div>

								<div class="space-y-1">
									{#each urbanStopIds as sid, idx (sid)}
										{@const st = stopMap.get(sid)}
										<div
											class="flex items-center justify-between gap-1.5 rounded-lg bg-muted/40 px-2.5 py-1.5"
										>
											<span class="min-w-0 flex-1 truncate text-[11px] font-medium">
												{idx + 1}. {pickLocalized(st) || sid}
											</span>
											<div class="flex shrink-0 gap-0.5">
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													aria-label={t('admin.moveStopUp')}
													title={t('admin.moveStopUp')}
													disabled={idx === 0}
													onclick={() => (urbanStopIds = moveItem(urbanStopIds, idx, -1))}
												>
													<ArrowUpIcon class="size-3.5" />
												</Button>
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													aria-label={t('admin.moveStopDown')}
													title={t('admin.moveStopDown')}
													disabled={idx === urbanStopIds.length - 1}
													onclick={() => (urbanStopIds = moveItem(urbanStopIds, idx, 1))}
												>
													<ArrowDownIcon class="size-3.5" />
												</Button>
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													aria-label={t('admin.removeStop')}
													title={t('admin.removeStop')}
													onclick={() =>
														(urbanStopIds = urbanStopIds.filter((item) => item !== sid))}
												>
													<XIcon class="size-3.5" />
												</Button>
											</div>
										</div>
									{/each}
								</div>
							</div>

							<!-- 2. Optional Intermediate Shaping Points -->
							<div class="space-y-2 rounded-xl border p-3">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<span class="font-semibold">
										2. {t('admin.shapingPointsTitle')} ({urbanShapingPoints.length})
									</span>
									{#if urbanShapingPoints.length > 0}
										<Button
											type="button"
											size="xs"
											variant="ghost"
											onclick={clearUrbanShapingPoints}
										>
											{t('admin.clearShapingPoints')}
										</Button>
									{/if}
								</div>
								<p class="text-[11px] leading-relaxed text-muted-foreground">
									{t('admin.tapMapAddShapingPoint')}
								</p>
							</div>

							<!-- 3. Resulting Route Geometry & OSRM Preview -->
							<div class="space-y-2.5 rounded-xl border p-3">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<span class="font-semibold">
										3. {t('admin.geometryTitle')} ({urbanGeometryCoords.length})
									</span>
									<Badge variant="outline" class="text-[10px]">
										{sourceBadgeLabel(urbanGeometrySource)} · {urbanMeasuredKm} km
									</Badge>
								</div>

								<div class="flex flex-wrap gap-1.5">
									<Button
										type="button"
										size="xs"
										variant="default"
										disabled={generatingOsrm || urbanStopIds.length < 2}
										onclick={generateUrbanOsrm}
									>
										{#if generatingOsrm}
											<LoaderCircleIcon class="size-3.5 animate-spin" />
											<span>{t('admin.osrmGenerating')}</span>
										{:else}
											<RouteIcon class="size-3.5" />
											<span>{t('admin.generateOsrmRoute')}</span>
										{/if}
									</Button>
									<Button
										type="button"
										size="xs"
										variant="outline"
										disabled={urbanStopIds.length < 2}
										onclick={syncUrbanSchematic}
									>
										{t('admin.syncFromStops')}
									</Button>
								</div>

								<TransitMap
									routeCoordinates={urbanGeometryCoords}
									routeColor={urbanColor}
									stops={urbanStopObjects.map((s, idx) => ({
										id: s.id,
										label: pickLocalized(s),
										coordinates: s.coordinates,
										isTerminal: idx === 0 || idx === urbanStopObjects.length - 1
									}))}
									shapingPoints={urbanShapingPoints}
									heightClass="h-[200px]"
									interactivePick
									onmapclick={addUrbanShapingPoint}
								/>
							</div>

							<div class="flex gap-2 pt-1">
								<Button
									type="button"
									variant="outline"
									size="sm"
									class="flex-1"
									onclick={() => (editingUrban = false)}
								>
									{t('app.cancel')}
								</Button>
								<Button type="submit" size="sm" class="flex-1">
									{t('admin.saveUrbanLine')}
								</Button>
							</div>
						</form>
					</Card.Content>
				</Card.Root>
			{:else}
				<Button type="button" size="sm" class="w-full" onclick={startNewUrbanLine}>
					<PlusIcon class="size-4" />
					<span>{t('admin.createButton')}</span>
				</Button>
				<div class="grid grid-cols-1 gap-2.5">
					{#each transportStore.dataset.urbanLines as line (line.id)}
						<Card.Root class="min-w-0 py-3">
							<Card.Content class="min-w-0 flex-row items-start justify-between gap-2 px-3.5 py-0">
								<div class="flex min-w-0 flex-1 items-start gap-2.5">
									<span
										class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
										style={`background-color: ${line.color}`}
									>
										{line.code}
									</span>
									<div class="min-w-0 flex-1 space-y-1">
										<p class="text-xs font-semibold break-words">{pickLocalized(line)}</p>
										<div class="flex min-w-0 flex-wrap items-center gap-1.5">
											<span class="min-w-0 text-[11px] break-words text-muted-foreground">
												{pickLocalized(cityMap.get(line.cityId))} · {line.stopIds.length}
												{t('passengerHome.stopsCount')}
											</span>
											<Badge variant="outline" class="shrink-0 text-[10px] uppercase">
												{line.geometrySource || 'schematic'}
											</Badge>
										</div>
									</div>
								</div>
								<div class="flex shrink-0 gap-1">
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => startEditUrbanLine(line)}
										aria-label={t('admin.editButton')}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('urban', line.id)}
										aria-label={t('admin.deleteButton')}
									>
										<Trash2Icon class="size-3.5 text-destructive" />
									</Button>
								</div>
							</Card.Content>
						</Card.Root>
					{/each}
				</div>
			{/if}
		</Tabs.Content>

		<!-- INTERCITY ROUTES TAB -->
		<Tabs.Content value="intercity" class="space-y-3 pt-3">
			{#if editingIc}
				<Card.Root>
					<Card.Content class="py-4">
						<form onsubmit={handleSaveIcRoute} class="space-y-3.5 text-xs">
							<div class="space-y-1">
								<Label for="ic-name-en" class="text-[11px]">{t('admin.nameEn')}</Label>
								<Input
									id="ic-name-en"
									bind:value={icNameEn}
									placeholder="Algiers → Sétif Express"
									class="h-9 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label for="ic-name-ar" class="text-[11px]">{t('admin.nameAr')}</Label>
								<Input
									id="ic-name-ar"
									bind:value={icNameAr}
									placeholder="الجزائر ← سطيف"
									class="h-9 text-xs"
								/>
							</div>

							<div class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
								<div class="min-w-0 space-y-1">
									<Label for="ic-origin-city" class="text-[11px]">{t('admin.originCity')}</Label>
									<select id="ic-origin-city" bind:value={icOriginCityId} class={selectClass}>
										{#each transportStore.dataset.cities as c (c.id)}
											<option value={c.id}>{pickLocalized(c)}</option>
										{/each}
									</select>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="ic-dest-city" class="text-[11px]">{t('admin.destinationCity')}</Label>
									<select id="ic-dest-city" bind:value={icDestCityId} class={selectClass}>
										{#each transportStore.dataset.cities as c (c.id)}
											<option value={c.id}>{pickLocalized(c)}</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="grid grid-cols-2 gap-2.5">
								<div class="min-w-0 space-y-1">
									<Label for="ic-distance-km" class="text-[11px]">{t('admin.distanceKm')}</Label>
									<Input
										id="ic-distance-km"
										type="number"
										bind:value={icDistanceKm}
										class="h-9 text-xs"
									/>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="ic-duration-min" class="text-[11px]">{t('admin.durationMin')}</Label>
									<Input
										id="ic-duration-min"
										type="number"
										bind:value={icDurationMin}
										class="h-9 text-xs"
									/>
								</div>
							</div>

							<!-- 1. Ordered Bus Stops -->
							<div class="space-y-2 rounded-xl border p-3">
								<Label for="ic-add-stop" class="block text-xs font-semibold">
									1. {t('admin.orderedStopsTitle')} ({icStopIds.length})
								</Label>
								<div class="flex gap-1.5">
									<select
										id="ic-add-stop"
										bind:value={icAddStopId}
										aria-label={t('admin.addStopToRoute')}
										class="{selectClass} flex-1"
									>
										{#each transportStore.dataset.stops as s (s.id)}
											<option value={s.id}>{pickLocalized(s)}</option>
										{/each}
									</select>
									<Button
										type="button"
										size="sm"
										variant="outline"
										class="h-9 min-w-9 shrink-0"
										aria-label={t('admin.addStopToRoute')}
										title={t('admin.addStopToRoute')}
										onclick={() => {
											if (icAddStopId && !icStopIds.includes(icAddStopId)) {
												icStopIds = [...icStopIds, icAddStopId];
											}
										}}
									>
										<PlusIcon class="size-4" />
									</Button>
								</div>

								<div class="space-y-1">
									{#each icStopIds as sid, idx (sid)}
										{@const st = stopMap.get(sid)}
										<div
											class="flex items-center justify-between gap-1.5 rounded-lg bg-muted/40 px-2.5 py-1.5"
										>
											<span class="min-w-0 flex-1 truncate text-[11px] font-medium">
												{idx + 1}. {pickLocalized(st) || sid}
											</span>
											<div class="flex shrink-0 gap-0.5">
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													aria-label={t('admin.moveStopUp')}
													title={t('admin.moveStopUp')}
													disabled={idx === 0}
													onclick={() => (icStopIds = moveItem(icStopIds, idx, -1))}
												>
													<ArrowUpIcon class="size-3.5" />
												</Button>
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													aria-label={t('admin.moveStopDown')}
													title={t('admin.moveStopDown')}
													disabled={idx === icStopIds.length - 1}
													onclick={() => (icStopIds = moveItem(icStopIds, idx, 1))}
												>
													<ArrowDownIcon class="size-3.5" />
												</Button>
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													aria-label={t('admin.removeStop')}
													title={t('admin.removeStop')}
													onclick={() => (icStopIds = icStopIds.filter((item) => item !== sid))}
												>
													<XIcon class="size-3.5" />
												</Button>
											</div>
										</div>
									{/each}
								</div>
							</div>

							<!-- 2. Optional Intermediate Shaping Points -->
							<div class="space-y-2 rounded-xl border p-3">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<span class="font-semibold">
										2. {t('admin.shapingPointsTitle')} ({icShapingPoints.length})
									</span>
									{#if icShapingPoints.length > 0}
										<Button type="button" size="xs" variant="ghost" onclick={clearIcShapingPoints}>
											{t('admin.clearShapingPoints')}
										</Button>
									{/if}
								</div>
								<p class="text-[11px] leading-relaxed text-muted-foreground">
									{t('admin.tapMapAddShapingPoint')}
								</p>
							</div>

							<!-- 3. Resulting Route Geometry & OSRM Preview -->
							<div class="space-y-2.5 rounded-xl border p-3">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<span class="font-semibold">
										3. {t('admin.geometryTitle')} ({icGeometryCoords.length})
									</span>
									<Badge variant="outline" class="text-[10px]">
										{sourceBadgeLabel(icGeometrySource)} · {icMeasuredKm} km
									</Badge>
								</div>

								<div class="flex flex-wrap gap-1.5">
									<Button
										type="button"
										size="xs"
										variant="default"
										disabled={generatingOsrm || icStopIds.length < 2}
										onclick={generateIcOsrm}
									>
										{#if generatingOsrm}
											<LoaderCircleIcon class="size-3.5 animate-spin" />
											<span>{t('admin.osrmGenerating')}</span>
										{:else}
											<RouteIcon class="size-3.5" />
											<span>{t('admin.generateOsrmRoute')}</span>
										{/if}
									</Button>
									<Button
										type="button"
										size="xs"
										variant="outline"
										disabled={icStopIds.length < 2}
										onclick={syncIcSchematic}
									>
										{t('admin.syncFromStops')}
									</Button>
								</div>

								<TransitMap
									routeCoordinates={icGeometryCoords}
									stops={icStopObjects.map((s, idx) => ({
										id: s.id,
										label: pickLocalized(s),
										coordinates: s.coordinates,
										isTerminal: idx === 0 || idx === icStopObjects.length - 1
									}))}
									shapingPoints={icShapingPoints}
									stopMinZoom={6.5}
									heightClass="h-[200px]"
									interactivePick
									onmapclick={addIcShapingPoint}
								/>
							</div>

							<div class="flex gap-2 pt-1">
								<Button
									type="button"
									variant="outline"
									size="sm"
									class="flex-1"
									onclick={() => (editingIc = false)}
								>
									{t('app.cancel')}
								</Button>
								<Button type="submit" size="sm" class="flex-1">
									{t('admin.saveIntercityRoute')}
								</Button>
							</div>
						</form>
					</Card.Content>
				</Card.Root>
			{:else}
				<Button type="button" size="sm" class="w-full" onclick={startNewIcRoute}>
					<PlusIcon class="size-4" />
					<span>{t('admin.createButton')}</span>
				</Button>
				<div class="grid grid-cols-1 gap-2.5">
					{#each transportStore.dataset.intercityRoutes as route (route.id)}
						<Card.Root class="min-w-0 py-3">
							<Card.Content class="min-w-0 flex-row items-start justify-between gap-2 px-3.5 py-0">
								<div class="min-w-0 flex-1 space-y-1">
									<p class="text-xs font-semibold break-words">{pickLocalized(route)}</p>
									<div class="flex min-w-0 flex-wrap items-center gap-1.5">
										<span
											class="min-w-0 text-[11px] break-words text-muted-foreground tabular-nums"
										>
											{route.stopIds.length}
											{t('passengerHome.stopsCount')} · {route.distanceKm} km
										</span>
										<Badge variant="outline" class="shrink-0 text-[10px] uppercase">
											{route.geometrySource || 'schematic'}
										</Badge>
									</div>
								</div>
								<div class="flex shrink-0 gap-1">
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => startEditIcRoute(route)}
										aria-label={t('admin.editButton')}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('intercity', route.id)}
										aria-label={t('admin.deleteButton')}
									>
										<Trash2Icon class="size-3.5 text-destructive" />
									</Button>
								</div>
							</Card.Content>
						</Card.Root>
					{/each}
				</div>
			{/if}
		</Tabs.Content>

		<!-- STOPS TAB -->
		<Tabs.Content value="stops" class="space-y-3 pt-3">
			{#if editingStop}
				<Card.Root>
					<Card.Content class="py-4">
						<form onsubmit={handleSaveStop} class="space-y-3.5 text-xs">
							<div class="space-y-1">
								<Label for="stop-name-en" class="text-[11px]">{t('admin.nameEn')}</Label>
								<Input
									id="stop-name-en"
									bind:value={stopNameEn}
									placeholder="Didouche Mourad Stop"
									class="h-9 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label for="stop-name-ar" class="text-[11px]">{t('admin.nameAr')}</Label>
								<Input
									id="stop-name-ar"
									bind:value={stopNameAr}
									placeholder="محطة ديدوش مراد"
									class="h-9 text-xs"
								/>
							</div>

							<div class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
								<div class="min-w-0 space-y-1">
									<Label for="stop-wilaya" class="text-[11px]">{t('admin.wilayaLabel')}</Label>
									<select
										id="stop-wilaya"
										bind:value={stopWilayaId}
										onchange={() => {
											const first = transportStore.dataset.cities.find(
												(c) => c.wilayaId === stopWilayaId
											);
											stopCityId = first?.id ?? '';
										}}
										class={selectClass}
									>
										{#each transportStore.dataset.wilayas as w (w.id)}
											<option value={w.id}>{w.code} · {pickLocalized(w)}</option>
										{/each}
									</select>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="stop-city" class="text-[11px]">{t('admin.cityLabel')}</Label>
									<select id="stop-city" bind:value={stopCityId} class={selectClass}>
										{#each stopCities as c (c.id)}
											<option value={c.id}>{pickLocalized(c)}</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="space-y-1">
								<Label for="stop-kind" class="text-[11px]">{t('admin.stopKind')}</Label>
								<select id="stop-kind" bind:value={stopKind} class={selectClass}>
									<option value="urban">urban</option>
									<option value="intercity">intercity</option>
									<option value="hub">hub</option>
								</select>
							</div>

							<div class="grid grid-cols-2 gap-2.5">
								<div class="min-w-0 space-y-1">
									<Label for="stop-lng" class="text-[11px]">{t('admin.longitude')}</Label>
									<Input
										id="stop-lng"
										type="number"
										step="0.0001"
										bind:value={stopLng}
										class="h-9 text-xs"
										required
									/>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="stop-lat" class="text-[11px]">{t('admin.latitude')}</Label>
									<Input
										id="stop-lat"
										type="number"
										step="0.0001"
										bind:value={stopLat}
										class="h-9 text-xs"
										required
									/>
								</div>
							</div>

							<p class="text-[11px] text-muted-foreground">{t('admin.tapMapPickCoord')}</p>
							<TransitMap
								stops={[
									{
										id: stopId || 'new-stop',
										label: stopNameEn || 'Stop',
										coordinates: [Number(stopLng) || 3.0588, Number(stopLat) || 36.7538],
										isTerminal: true,
										selected: true
									}
								]}
								heightClass="h-[190px]"
								interactivePick
								onmapclick={([lng, lat]) => {
									stopLng = String(lng);
									stopLat = String(lat);
								}}
							/>

							<div class="flex gap-2 pt-1">
								<Button
									type="button"
									variant="outline"
									size="sm"
									class="flex-1"
									onclick={() => (editingStop = false)}
								>
									{t('app.cancel')}
								</Button>
								<Button type="submit" size="sm" class="flex-1">{t('admin.saveStop')}</Button>
							</div>
						</form>
					</Card.Content>
				</Card.Root>
			{:else}
				<Button type="button" size="sm" class="w-full" onclick={startNewStop}>
					<PlusIcon class="size-4" />
					<span>{t('admin.createButton')}</span>
				</Button>
				<div class="grid grid-cols-1 gap-2.5">
					{#each transportStore.dataset.stops as stop (stop.id)}
						<Card.Root class="min-w-0 py-3">
							<Card.Content class="min-w-0 flex-row items-start justify-between gap-2 px-3.5 py-0">
								<div class="min-w-0 flex-1 space-y-1">
									<div class="flex flex-wrap items-center gap-1.5">
										<p class="text-xs font-semibold break-words">{pickLocalized(stop)}</p>
										<Badge variant="outline" class="shrink-0 text-[10px] capitalize">
											{stop.kind}
										</Badge>
									</div>
									<p class="truncate text-[11px] text-muted-foreground tabular-nums">
										{pickLocalized(cityMap.get(stop.cityId))} · {stop.coordinates[1].toFixed(3)}, {stop.coordinates[0].toFixed(
											3
										)}
									</p>
								</div>
								<div class="flex shrink-0 gap-1">
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => startEditStop(stop)}
										aria-label={t('admin.editButton')}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('stop', stop.id)}
										aria-label={t('admin.deleteButton')}
									>
										<Trash2Icon class="size-3.5 text-destructive" />
									</Button>
								</div>
							</Card.Content>
						</Card.Root>
					{/each}
				</div>
			{/if}
		</Tabs.Content>
	</Tabs.Root>
</div>

<ConfirmDialog
	bind:open={confirmOpen}
	title={t('admin.confirmDeleteTitle')}
	description={t('admin.confirmDeleteDesc')}
	onconfirm={confirmDelete}
/>
