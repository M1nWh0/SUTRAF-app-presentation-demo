<script>
	import PlusIcon from '@lucide/svelte/icons/plus';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
	import XIcon from '@lucide/svelte/icons/x';
	import TransitMap from '#lib/components/map/TransitMap.svelte';
	import ConfirmDialog from '#lib/components/shell/ConfirmDialog.svelte';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { createLineString } from '#lib/domain/models.js';
	import { pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	let activeTab = $state('urban');
	let formError = $state('');
	let formSuccess = $state('');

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
	let urbanGeometryCoords = $state(/** @type {[number, number][]} */ ([]));
	let urbanAddStopId = $state('');
	let urbanShowMapPreview = $state(true);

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
	let icGeometryCoords = $state(/** @type {[number, number][]} */ ([]));
	let icAddStopId = $state('');
	let icShowMapPreview = $state(true);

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
	let stopShowMapPicker = $state(true);

	let stopMap = $derived(new Map(transportStore.dataset.stops.map((s) => [s.id, s])));
	let cityMap = $derived(new Map(transportStore.dataset.cities.map((c) => [c.id, c])));

	let urbanCities = $derived(
		transportStore.dataset.cities.filter((c) => c.wilayaId === urbanWilayaId)
	);
	let stopCities = $derived(
		transportStore.dataset.cities.filter((c) => c.wilayaId === stopWilayaId)
	);

	function clearFeedback() {
		formError = '';
		formSuccess = '';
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
		urbanGeometryCoords = [];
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
		urbanGeometryCoords = line.geometry.coordinates.map(([lng, lat]) => [lng, lat]);
		urbanAddStopId = transportStore.dataset.stops[0]?.id ?? '';
	}

	function syncUrbanGeometryFromStops() {
		const coords = urbanStopIds.map((id) => stopMap.get(id)?.coordinates).filter(Boolean);
		urbanGeometryCoords = /** @type {[number, number][]} */ (coords.map((c) => [c[0], c[1]]));
	}

	function handleSaveUrbanLine(e) {
		e.preventDefault();
		clearFeedback();
		try {
			const coords =
				urbanGeometryCoords.length >= 2
					? urbanGeometryCoords
					: urbanStopIds.map((id) => stopMap.get(id)?.coordinates).filter(Boolean);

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
		icGeometryCoords = [];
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
		icGeometryCoords = route.geometry.coordinates.map(([lng, lat]) => [lng, lat]);
		icAddStopId = transportStore.dataset.stops[0]?.id ?? '';
	}

	function syncIcGeometryFromStops() {
		const coords = icStopIds.map((id) => stopMap.get(id)?.coordinates).filter(Boolean);
		icGeometryCoords = /** @type {[number, number][]} */ (coords.map((c) => [c[0], c[1]]));
	}

	function handleSaveIcRoute(e) {
		e.preventDefault();
		clearFeedback();
		try {
			const coords =
				icGeometryCoords.length >= 2
					? icGeometryCoords
					: icStopIds.map((id) => stopMap.get(id)?.coordinates).filter(Boolean);

			transportStore.saveIntercityRoute({
				id: icId || undefined,
				originCityId: icOriginCityId,
				destinationCityId: icDestCityId,
				nameEn: icNameEn.trim(),
				nameAr: icNameAr.trim() || icNameEn.trim(),
				distanceKm: Number(icDistanceKm) || 100,
				estimatedDurationMin: Number(icDurationMin) || 90,
				stopIds: icStopIds,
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
	<h1 class="text-lg font-bold tracking-tight">{t('admin.routesTitle')}</h1>

	{#if formError}
		<p
			role="alert"
			class="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
		>
			{formError}
		</p>
	{/if}
	{#if formSuccess}
		<p
			role="status"
			class="rounded-xl border border-primary/30 bg-primary/10 p-2.5 text-xs font-medium text-primary"
		>
			{formSuccess}
		</p>
	{/if}

	<Tabs.Root bind:value={activeTab}>
		<Tabs.List class="grid w-full grid-cols-3">
			<Tabs.Trigger value="urban" class="text-xs">{t('admin.tabUrban')}</Tabs.Trigger>
			<Tabs.Trigger value="intercity" class="text-xs">{t('admin.tabIntercity')}</Tabs.Trigger>
			<Tabs.Trigger value="stops" class="text-xs">{t('admin.tabStops')}</Tabs.Trigger>
		</Tabs.List>

		<!-- URBAN LINES TAB -->
		<Tabs.Content value="urban" class="space-y-3 pt-3">
			{#if editingUrban}
				<Card.Root>
					<Card.Content class="py-4">
						<form onsubmit={handleSaveUrbanLine} class="space-y-3 text-xs">
							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.lineCode')}</Label>
									<Input bind:value={urbanCode} placeholder="S9" class="h-8 text-xs" required />
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.colorLabel')}</Label>
									<input
										type="color"
										bind:value={urbanColor}
										class="h-8 w-full rounded border bg-background px-1"
									/>
								</div>
							</div>

							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.nameEn')}</Label>
								<Input
									bind:value={urbanNameEn}
									placeholder="Sample Line Name"
									class="h-8 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.nameAr')}</Label>
								<Input bind:value={urbanNameAr} placeholder="اسم الخط" class="h-8 text-xs" />
							</div>

							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.wilayaLabel')}</Label>
									<select
										bind:value={urbanWilayaId}
										onchange={() => {
											const first = transportStore.dataset.cities.find(
												(c) => c.wilayaId === urbanWilayaId
											);
											urbanCityId = first?.id ?? '';
										}}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each transportStore.dataset.wilayas as w (w.id)}
											<option value={w.id}>{w.code} · {pickLocalized(w)}</option>
										{/each}
									</select>
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.cityLabel')}</Label>
									<select
										bind:value={urbanCityId}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each urbanCities as c (c.id)}
											<option value={c.id}>{pickLocalized(c)}</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.originLabel')}</Label>
									<Input bind:value={urbanOriginEn} placeholder="Origin" class="h-8 text-xs" />
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.destinationLabel')}</Label>
									<Input bind:value={urbanDestEn} placeholder="Destination" class="h-8 text-xs" />
								</div>
							</div>

							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.statusLabel')}</Label>
								<select
									bind:value={urbanStatus}
									class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
								>
									<option value="active">active</option>
									<option value="limited">limited</option>
									<option value="inactive">inactive</option>
								</select>
							</div>

							<div class="space-y-2 rounded-xl border p-2.5">
								<p class="font-semibold">{t('admin.orderedStopsTitle')} ({urbanStopIds.length})</p>
								<div class="flex gap-1.5">
									<select
										bind:value={urbanAddStopId}
										class="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each transportStore.dataset.stops as s (s.id)}
											<option value={s.id}>{pickLocalized(s)}</option>
										{/each}
									</select>
									<Button
										type="button"
										size="xs"
										variant="outline"
										onclick={() => {
											if (urbanAddStopId && !urbanStopIds.includes(urbanAddStopId)) {
												urbanStopIds = [...urbanStopIds, urbanAddStopId];
											}
										}}
									>
										<PlusIcon class="size-3.5" />
									</Button>
								</div>

								<div class="space-y-1">
									{#each urbanStopIds as sid, idx (sid)}
										{@const st = stopMap.get(sid)}
										<div
											class="flex items-center justify-between gap-1 rounded-lg bg-muted/40 px-2 py-1"
										>
											<span class="truncate text-[11px] font-medium">
												{idx + 1}. {pickLocalized(st) || sid}
											</span>
											<div class="flex shrink-0 gap-0.5">
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													disabled={idx === 0}
													onclick={() => (urbanStopIds = moveItem(urbanStopIds, idx, -1))}
												>
													<ArrowUpIcon class="size-3" />
												</Button>
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													disabled={idx === urbanStopIds.length - 1}
													onclick={() => (urbanStopIds = moveItem(urbanStopIds, idx, 1))}
												>
													<ArrowDownIcon class="size-3" />
												</Button>
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													onclick={() =>
														(urbanStopIds = urbanStopIds.filter((item) => item !== sid))}
												>
													<XIcon class="size-3" />
												</Button>
											</div>
										</div>
									{/each}
								</div>
							</div>

							<div class="space-y-2 rounded-xl border p-2.5">
								<div class="flex items-center justify-between gap-2">
									<span class="font-semibold">
										{t('admin.geometryTitle')} ({urbanGeometryCoords.length})
									</span>
									<div class="flex gap-1">
										<Button
											type="button"
											size="xs"
											variant="outline"
											onclick={syncUrbanGeometryFromStops}
										>
											{t('admin.syncFromStops')}
										</Button>
										{#if urbanGeometryCoords.length > 0}
											<Button
												type="button"
												size="xs"
												variant="ghost"
												onclick={() => (urbanGeometryCoords = urbanGeometryCoords.slice(0, -1))}
											>
												{t('admin.clearLastPoint')}
											</Button>
										{/if}
									</div>
								</div>
								<p class="text-[11px] text-muted-foreground">{t('admin.tapMapAddPoint')}</p>
								{#if urbanShowMapPreview}
									<TransitMap
										routeCoordinates={urbanGeometryCoords}
										routeColor={urbanColor}
										stops={urbanStopIds
											.map((id) => stopMap.get(id))
											.filter(Boolean)
											.map((s) => ({
												id: s.id,
												label: pickLocalized(s),
												coordinates: s.coordinates,
												isTerminal: true
											}))}
										heightClass="h-[190px]"
										interactivePick
										onmapclick={(coords) => {
											urbanGeometryCoords = [...urbanGeometryCoords, coords];
										}}
									/>
								{/if}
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
				<div class="grid gap-2">
					{#each transportStore.dataset.urbanLines as line (line.id)}
						<Card.Root class="py-2.5">
							<Card.Content class="flex items-center justify-between gap-2 px-3 py-0">
								<div class="flex min-w-0 items-center gap-2.5">
									<span
										class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
										style={`background-color: ${line.color}`}
									>
										{line.code}
									</span>
									<div class="min-w-0">
										<p class="truncate text-xs font-semibold">{pickLocalized(line)}</p>
										<p class="truncate text-[11px] text-muted-foreground">
											{pickLocalized(cityMap.get(line.cityId))} · {line.stopIds.length}
											{t('passengerHome.stopsCount')}
										</p>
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
						<form onsubmit={handleSaveIcRoute} class="space-y-3 text-xs">
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.nameEn')}</Label>
								<Input
									bind:value={icNameEn}
									placeholder="Algiers → Sétif Express"
									class="h-8 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.nameAr')}</Label>
								<Input bind:value={icNameAr} placeholder="الجزائر ← سطيف" class="h-8 text-xs" />
							</div>

							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.originCity')}</Label>
									<select
										bind:value={icOriginCityId}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each transportStore.dataset.cities as c (c.id)}
											<option value={c.id}>{pickLocalized(c)}</option>
										{/each}
									</select>
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.destinationCity')}</Label>
									<select
										bind:value={icDestCityId}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each transportStore.dataset.cities as c (c.id)}
											<option value={c.id}>{pickLocalized(c)}</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.distanceKm')}</Label>
									<Input type="number" bind:value={icDistanceKm} class="h-8 text-xs" />
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.durationMin')}</Label>
									<Input type="number" bind:value={icDurationMin} class="h-8 text-xs" />
								</div>
							</div>

							<div class="space-y-2 rounded-xl border p-2.5">
								<p class="font-semibold">{t('admin.orderedStopsTitle')} ({icStopIds.length})</p>
								<div class="flex gap-1.5">
									<select
										bind:value={icAddStopId}
										class="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each transportStore.dataset.stops as s (s.id)}
											<option value={s.id}>{pickLocalized(s)}</option>
										{/each}
									</select>
									<Button
										type="button"
										size="xs"
										variant="outline"
										onclick={() => {
											if (icAddStopId && !icStopIds.includes(icAddStopId)) {
												icStopIds = [...icStopIds, icAddStopId];
											}
										}}
									>
										<PlusIcon class="size-3.5" />
									</Button>
								</div>

								<div class="space-y-1">
									{#each icStopIds as sid, idx (sid)}
										{@const st = stopMap.get(sid)}
										<div
											class="flex items-center justify-between gap-1 rounded-lg bg-muted/40 px-2 py-1"
										>
											<span class="truncate text-[11px] font-medium">
												{idx + 1}. {pickLocalized(st) || sid}
											</span>
											<div class="flex shrink-0 gap-0.5">
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													disabled={idx === 0}
													onclick={() => (icStopIds = moveItem(icStopIds, idx, -1))}
												>
													<ArrowUpIcon class="size-3" />
												</Button>
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													disabled={idx === icStopIds.length - 1}
													onclick={() => (icStopIds = moveItem(icStopIds, idx, 1))}
												>
													<ArrowDownIcon class="size-3" />
												</Button>
												<Button
													type="button"
													size="icon-xs"
													variant="ghost"
													onclick={() => (icStopIds = icStopIds.filter((item) => item !== sid))}
												>
													<XIcon class="size-3" />
												</Button>
											</div>
										</div>
									{/each}
								</div>
							</div>

							<div class="space-y-2 rounded-xl border p-2.5">
								<div class="flex items-center justify-between gap-2">
									<span class="font-semibold">
										{t('admin.geometryTitle')} ({icGeometryCoords.length})
									</span>
									<div class="flex gap-1">
										<Button
											type="button"
											size="xs"
											variant="outline"
											onclick={syncIcGeometryFromStops}
										>
											{t('admin.syncFromStops')}
										</Button>
										{#if icGeometryCoords.length > 0}
											<Button
												type="button"
												size="xs"
												variant="ghost"
												onclick={() => (icGeometryCoords = icGeometryCoords.slice(0, -1))}
											>
												{t('admin.clearLastPoint')}
											</Button>
										{/if}
									</div>
								</div>
								{#if icShowMapPreview}
									<TransitMap
										routeCoordinates={icGeometryCoords}
										stops={icStopIds
											.map((id) => stopMap.get(id))
											.filter(Boolean)
											.map((s) => ({
												id: s.id,
												label: pickLocalized(s),
												coordinates: s.coordinates,
												isTerminal: true
											}))}
										stopMinZoom={6.5}
										heightClass="h-[190px]"
										interactivePick
										onmapclick={(coords) => {
											icGeometryCoords = [...icGeometryCoords, coords];
										}}
									/>
								{/if}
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
				<div class="grid gap-2">
					{#each transportStore.dataset.intercityRoutes as route (route.id)}
						<Card.Root class="py-2.5">
							<Card.Content class="flex items-center justify-between gap-2 px-3 py-0">
								<div class="min-w-0">
									<p class="truncate text-xs font-semibold">{pickLocalized(route)}</p>
									<p class="truncate text-[11px] text-muted-foreground tabular-nums">
										{route.stopIds.length}
										{t('passengerHome.stopsCount')} · {route.distanceKm} km
									</p>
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
						<form onsubmit={handleSaveStop} class="space-y-3 text-xs">
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.nameEn')}</Label>
								<Input
									bind:value={stopNameEn}
									placeholder="Didouche Mourad Stop"
									class="h-8 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.nameAr')}</Label>
								<Input bind:value={stopNameAr} placeholder="محطة ديدوش مراد" class="h-8 text-xs" />
							</div>

							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.wilayaLabel')}</Label>
									<select
										bind:value={stopWilayaId}
										onchange={() => {
											const first = transportStore.dataset.cities.find(
												(c) => c.wilayaId === stopWilayaId
											);
											stopCityId = first?.id ?? '';
										}}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each transportStore.dataset.wilayas as w (w.id)}
											<option value={w.id}>{w.code} · {pickLocalized(w)}</option>
										{/each}
									</select>
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.cityLabel')}</Label>
									<select
										bind:value={stopCityId}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each stopCities as c (c.id)}
											<option value={c.id}>{pickLocalized(c)}</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.stopKind')}</Label>
								<select
									bind:value={stopKind}
									class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
								>
									<option value="urban">urban</option>
									<option value="intercity">intercity</option>
									<option value="hub">hub</option>
								</select>
							</div>

							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.longitude')}</Label>
									<Input
										type="number"
										step="0.0001"
										bind:value={stopLng}
										class="h-8 text-xs"
										required
									/>
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.latitude')}</Label>
									<Input
										type="number"
										step="0.0001"
										bind:value={stopLat}
										class="h-8 text-xs"
										required
									/>
								</div>
							</div>

							<p class="text-[11px] text-muted-foreground">{t('admin.tapMapPickCoord')}</p>
							{#if stopShowMapPicker}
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
									heightClass="h-[180px]"
									interactivePick
									onmapclick={([lng, lat]) => {
										stopLng = String(lng);
										stopLat = String(lat);
									}}
								/>
							{/if}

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
				<div class="grid gap-2">
					{#each transportStore.dataset.stops as stop (stop.id)}
						<Card.Root class="py-2.5">
							<Card.Content class="flex items-center justify-between gap-2 px-3 py-0">
								<div class="min-w-0">
									<div class="flex items-center gap-1.5">
										<p class="truncate text-xs font-semibold">{pickLocalized(stop)}</p>
										<Badge variant="outline" class="text-[10px] capitalize">{stop.kind}</Badge>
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
