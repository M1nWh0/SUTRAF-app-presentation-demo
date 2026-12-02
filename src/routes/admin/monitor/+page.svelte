<script>
	import { onMount } from 'svelte';
	import PlayIcon from '@lucide/svelte/icons/play';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import RotateCcwIcon from '@lucide/svelte/icons/rotate-ccw';
	import LocateFixedIcon from '@lucide/svelte/icons/locate-fixed';
	import GaugeIcon from '@lucide/svelte/icons/gauge';
	import CompassIcon from '@lucide/svelte/icons/compass';
	import AdminPageHeader from '#lib/components/shell/AdminPageHeader.svelte';
	import TransitMap from '#lib/components/map/TransitMap.svelte';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import {
		computeTripLiveSnapshot,
		formatHeadingDirection,
		MAX_SIMULATION_SPEED_KMH,
		MIN_SIMULATION_SPEED_KMH
	} from '#lib/domain/simulation.js';
	import { canTransitionTripStatus } from '#lib/domain/validation.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	let selectedTripId = $state('');
	let focusTrigger = $state(0);
	let actionError = $state('');
	/** @type {Record<string, string>} */
	let speedDrafts = $state({});

	onMount(() => transportStore.startLiveClock());

	let stopMap = $derived(new Map(transportStore.dataset.stops.map((s) => [s.id, s])));
	let urbanMap = $derived(new Map(transportStore.dataset.urbanLines.map((l) => [l.id, l])));
	let intercityMap = $derived(
		new Map(transportStore.dataset.intercityRoutes.map((r) => [r.id, r]))
	);
	let busMap = $derived(new Map(transportStore.dataset.buses.map((b) => [b.id, b])));
	let driverMap = $derived(new Map(transportStore.dataset.drivers.map((d) => [d.id, d])));

	let tripMonitorItems = $derived.by(() => {
		const now = transportStore.nowMs;
		return transportStore.dataset.trips.map((trip) => {
			const route =
				trip.routeType === 'urban' ? urbanMap.get(trip.routeId) : intercityMap.get(trip.routeId);
			const bus = busMap.get(trip.busId) ?? null;
			const driver = driverMap.get(trip.driverId) ?? null;
			const orderedStops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
				(route?.stopIds ?? []).map((id) => stopMap.get(id)).filter(Boolean)
			);
			const snapshot = computeTripLiveSnapshot(
				trip,
				route?.geometry.coordinates ?? [],
				orderedStops,
				now
			);
			return {
				trip,
				route: route ?? null,
				bus,
				driver,
				orderedStops,
				snapshot
			};
		});
	});

	$effect(() => {
		if (
			tripMonitorItems.length > 0 &&
			!tripMonitorItems.some((item) => item.trip.id === selectedTripId)
		) {
			selectedTripId =
				tripMonitorItems.find((i) => i.snapshot.status === 'Running')?.trip.id ??
				tripMonitorItems[0].trip.id;
		}
	});

	let selectedItem = $derived(
		tripMonitorItems.find((item) => item.trip.id === selectedTripId) ?? tripMonitorItems[0] ?? null
	);

	let mapRoutes = $derived.by(() => {
		/** @type {{ id: string, coordinates: [number, number][], color: string, selected: boolean }[]} */
		const list = [];
		const selectedTrip = transportStore.dataset.trips.find((tr) => tr.id === selectedTripId);
		const selectedRouteId = selectedTrip?.routeId ?? null;
		for (const trip of transportStore.dataset.trips) {
			const route =
				trip.routeType === 'urban' ? urbanMap.get(trip.routeId) : intercityMap.get(trip.routeId);
			if (!route || list.some((r) => r.id === route.id)) continue;
			list.push({
				id: route.id,
				coordinates: route.geometry.coordinates,
				color: 'color' in route ? route.color : '#15803d',
				selected: selectedRouteId ? route.id === selectedRouteId : true
			});
		}
		return list;
	});

	let mapStops = $derived(
		selectedItem
			? selectedItem.orderedStops.map((stop, idx) => ({
					id: stop.id,
					label: pickLocalized(stop),
					kind: stop.kind,
					coordinates: stop.coordinates,
					isTerminal: idx === 0 || idx === selectedItem.orderedStops.length - 1,
					selected: idx === selectedItem.snapshot.nextStopIndex
				}))
			: []
	);

	let mapBuses = $derived(
		tripMonitorItems
			.filter((item) => item.snapshot.status !== 'Inactive')
			.map((item) => ({
				tripId: item.trip.id,
				label: item.bus?.label ?? item.trip.id,
				coordinates: item.snapshot.coordinates,
				bearingDeg: item.snapshot.bearingDeg,
				status: item.snapshot.status,
				selected: item.trip.id === selectedTripId
			}))
	);

	/** @param {string} tripId */
	function selectAndFocusTrip(tripId) {
		selectedTripId = tripId;
		focusTrigger += 1;
	}

	/**
	 * @param {string} tripId
	 * @param {import('#lib/domain/models.js').TripStatus} nextStatus
	 */
	function setStatus(tripId, nextStatus) {
		actionError = '';
		try {
			transportStore.transitionTripStatus(tripId, nextStatus);
		} catch (err) {
			actionError = err instanceof Error ? err.message : 'Status update failed';
		}
	}

	/** @param {string} tripId */
	function resetTrip(tripId) {
		actionError = '';
		try {
			transportStore.resetTripSimulation(tripId);
		} catch (err) {
			actionError = err instanceof Error ? err.message : 'Reset failed';
		}
	}

	/**
	 * @param {string} tripId
	 * @param {number} nextSpeed
	 */
	function applySpeed(tripId, nextSpeed) {
		actionError = '';
		try {
			transportStore.setTripSpeed(tripId, nextSpeed);
			speedDrafts[tripId] = String(
				Math.min(
					MAX_SIMULATION_SPEED_KMH,
					Math.max(MIN_SIMULATION_SPEED_KMH, Math.round(nextSpeed))
				)
			);
		} catch (err) {
			actionError = err instanceof Error ? err.message : 'Speed update failed';
		}
	}
</script>

<div class="space-y-4">
	<AdminPageHeader
		title={t('admin.monitorTitle')}
		subtitle={t('admin.monitorSubtitle')}
		badgeLabel={t('app.simulated')}
		badgeVariant="secondary"
	/>

	{#if tripMonitorItems.length === 0}
		<StateNotice kind="empty" title={t('app.emptyTitle')} />
	{:else}
		<!-- Multi-Bus Geographic Monitor Map -->
		<section class="space-y-2">
			<div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
				<div class="flex flex-wrap items-center gap-2">
					<span class="inline-flex items-center gap-1">
						<span class="size-2.5 rounded-full bg-[#15803d]"></span>
						{t('app.tripStatuses.Running')}
					</span>
					<span class="inline-flex items-center gap-1">
						<span class="size-2.5 rounded-full bg-[#d97706]"></span>
						{t('app.tripStatuses.Paused')}
					</span>
					<span class="inline-flex items-center gap-1">
						<span class="size-2.5 rounded-full bg-[#2563eb]"></span>
						{t('app.tripStatuses.Scheduled')}
					</span>
					<span class="inline-flex items-center gap-1">
						<span class="size-2.5 rounded-full bg-[#475569]"></span>
						{t('app.tripStatuses.Completed')}
					</span>
				</div>
				{#if selectedItem}
					<Button type="button" variant="outline" size="xs" onclick={() => (focusTrigger += 1)}>
						<LocateFixedIcon class="size-3.5" />
						<span>{t('admin.focusBus')}</span>
					</Button>
				{/if}
			</div>

			<TransitMap
				routes={mapRoutes}
				stops={mapStops}
				buses={mapBuses}
				focusCoordinates={selectedItem?.snapshot.coordinates ?? null}
				focusZoom={12.5}
				{focusTrigger}
				stopMinZoom={11}
				heightClass="h-[260px]"
				onbusselect={(tripId) => selectAndFocusTrip(tripId)}
			/>
		</section>

		{#if actionError}
			<p role="alert" class="text-xs font-medium text-destructive">{actionError}</p>
		{/if}

		<!-- Selected Vehicle Telemetry Card -->
		{#if selectedItem}
			{@const sel = selectedItem}
			{@const selPct = Math.round(sel.snapshot.progress * 100)}
			<Card.Root class="border-primary/40 bg-primary/5 py-3">
				<Card.Content class="space-y-2 px-3.5 py-0 text-xs">
					<div class="flex flex-wrap items-start justify-between gap-2">
						<div class="min-w-0 flex-1">
							<p class="text-[10px] font-semibold tracking-wide text-primary uppercase">
								{t('admin.selectedBusTitle')}
							</p>
							<p class="font-bold break-words">
								{sel.bus?.label ?? sel.trip.busId} · {pickLocalized(sel.route) || sel.trip.routeId}
							</p>
						</div>
						<Badge class="shrink-0 text-[10px] tabular-nums">
							{sel.snapshot.status} · {selPct}%
						</Badge>
					</div>

					<div class="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
						<div class="min-w-0">
							<span class="text-muted-foreground">{t('driver.directionLabel')}: </span>
							<span class="font-medium">
								{formatHeadingDirection(sel.snapshot.bearingDeg, preferences.language)}
							</span>
						</div>
						<div class="min-w-0">
							<span class="text-muted-foreground">{t('driver.travelledLabel')}: </span>
							<span class="font-medium">
								{sel.snapshot.travelledKm} / {sel.snapshot.totalKm} km
							</span>
						</div>
					</div>
				</Card.Content>
			</Card.Root>
		{/if}

		<!-- Fleet Simulation Controls List (NO progress percentage sliders) -->
		<div class="grid grid-cols-1 gap-3">
			{#each tripMonitorItems as item (item.trip.id)}
				{@const trip = item.trip}
				{@const snap = item.snapshot}
				{@const progressPct = Math.round(snap.progress * 100)}
				{@const isSelected = trip.id === selectedTripId}
				{@const draftSpeed = speedDrafts[trip.id] ?? String(snap.speedKmh)}
				<Card.Root
					class={isSelected
						? 'border-primary py-3 ring-1 ring-primary/30 transition-colors'
						: 'py-3 transition-colors'}
				>
					<Card.Content class="space-y-3 px-3.5 py-0">
						<div class="flex flex-wrap items-start justify-between gap-2">
							<button
								type="button"
								class="min-w-0 flex-1 text-start"
								onclick={() => selectAndFocusTrip(trip.id)}
							>
								<p class="text-xs font-bold break-words">
									{pickLocalized(item.route) || trip.routeId}
								</p>
								<p class="text-[11px] break-words text-muted-foreground">
									{item.bus?.label ?? trip.busId} ·
									{preferences.language === 'ar'
										? item.driver?.displayNameAr
										: item.driver?.displayNameEn}
								</p>
							</button>
							<div class="flex shrink-0 flex-wrap items-center gap-1">
								{#if item.route?.geometrySource}
									<Badge variant="outline" class="text-[10px] uppercase">
										{item.route.geometrySource}
									</Badge>
								{/if}
								<Badge variant="secondary" class="text-[10px] tabular-nums">
									{snap.status} · {progressPct}%
								</Badge>
							</div>
						</div>

						<!-- Read-only distance progress bar + heading/speed telemetry -->
						<div class="space-y-1.5">
							<div class="h-1.5 w-full overflow-hidden rounded-full bg-muted">
								<div
									class="h-full rounded-full bg-primary transition-[width] duration-300"
									style={`width: ${progressPct}%`}
								></div>
							</div>
							<div
								class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground tabular-nums"
							>
								<span class="inline-flex items-center gap-1">
									<CompassIcon class="size-3 text-primary" />
									{formatHeadingDirection(snap.bearingDeg, preferences.language)}
								</span>
								<span>
									{snap.travelledKm} / {snap.totalKm} km · {snap.speedKmh} km/h
								</span>
							</div>
						</div>

						<!-- Expected speed adjustment control (km/h, not position percentage) -->
						<div class="space-y-1.5 rounded-lg border bg-muted/40 p-2">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<label
									for={`speed-${trip.id}`}
									class="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
								>
									<GaugeIcon class="size-3 text-primary" />
									<span>{t('admin.speedKmh')}</span>
								</label>
								<div class="flex items-center gap-1">
									<Input
										id={`speed-${trip.id}`}
										type="number"
										min={MIN_SIMULATION_SPEED_KMH}
										max={MAX_SIMULATION_SPEED_KMH}
										value={draftSpeed}
										oninput={(e) => {
											speedDrafts[trip.id] = /** @type {HTMLInputElement} */ (
												e.currentTarget
											).value;
										}}
										class="h-7 w-16 px-2 text-xs tabular-nums"
									/>
									<Button
										type="button"
										size="xs"
										variant="secondary"
										onclick={() => applySpeed(trip.id, Number(draftSpeed) || snap.speedKmh)}
									>
										{t('admin.applySpeed')}
									</Button>
								</div>
							</div>
							<div class="flex flex-wrap gap-1">
								{#each [25, 40, 80, 120] as presetSpeed (presetSpeed)}
									<Button
										type="button"
										size="xs"
										variant={snap.speedKmh === presetSpeed ? 'default' : 'outline'}
										class="px-2.5 text-[11px] tabular-nums"
										onclick={() => applySpeed(trip.id, presetSpeed)}
									>
										{presetSpeed} km/h
									</Button>
								{/each}
							</div>
						</div>

						<div class="flex flex-wrap gap-1.5">
							<Button
								type="button"
								size="xs"
								variant="outline"
								disabled={!canTransitionTripStatus(snap.status, 'Running') ||
									snap.status === 'Running'}
								onclick={() => setStatus(trip.id, 'Running')}
							>
								<PlayIcon class="size-3 shrink-0" />
								<span>
									{snap.status === 'Paused' ? t('driver.resumeTrip') : t('driver.startTrip')}
								</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="outline"
								disabled={!canTransitionTripStatus(snap.status, 'Paused') ||
									snap.status === 'Paused'}
								onclick={() => setStatus(trip.id, 'Paused')}
							>
								<PauseIcon class="size-3 shrink-0" />
								<span>{t('driver.pauseTrip')}</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="outline"
								disabled={!canTransitionTripStatus(snap.status, 'Completed') ||
									snap.status === 'Completed'}
								onclick={() => setStatus(trip.id, 'Completed')}
							>
								<CheckCircle2Icon class="size-3 shrink-0" />
								<span>{t('driver.finishTrip')}</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="ghost"
								disabled={snap.status === 'Scheduled' && snap.travelledKm === 0}
								onclick={() => resetTrip(trip.id)}
							>
								<RotateCcwIcon class="size-3 shrink-0" />
								<span>{t('admin.resetTrip')}</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="ghost"
								onclick={() => selectAndFocusTrip(trip.id)}
							>
								<LocateFixedIcon class="size-3 shrink-0" />
								<span>{t('admin.focusBus')}</span>
							</Button>
						</div>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>
	{/if}
</div>
