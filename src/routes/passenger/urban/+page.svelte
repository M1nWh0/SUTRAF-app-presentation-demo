<script>
	import { onDestroy } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import BusIcon from '@lucide/svelte/icons/bus';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import PlayIcon from '@lucide/svelte/icons/play';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import StepForwardIcon from '@lucide/svelte/icons/step-forward';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import InfoIcon from '@lucide/svelte/icons/info';
	import TransitMap from '#lib/components/map/TransitMap.svelte';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';
	import { estimateStopArrivals } from '#lib/domain/geometry.js';

	let showAllCities = $state(false);
	let autoSimulate = $state(false);
	let selectedTripId = $state('');
	let selectedStopId = $state('');
	let busDialogOpen = $state(false);
	let stopDialogOpen = $state(false);
	/** @type {ReturnType<typeof setInterval> | null} */
	let simTimer = null;

	let selectedLineId = $derived(
		typeof window !== 'undefined' ? (page.url.searchParams.get('line') ?? '') : ''
	);

	let selectedCity = $derived(
		transportStore.dataset.cities.find((c) => c.id === preferences.selectedCityId) ??
			transportStore.dataset.cities[0]
	);

	let visibleLines = $derived(
		showAllCities
			? transportStore.dataset.urbanLines
			: transportStore.dataset.urbanLines.filter((l) => l.cityId === selectedCity?.id)
	);

	let activeLine = $derived(
		transportStore.dataset.urbanLines.find((l) => l.id === selectedLineId) ?? null
	);

	let stopMap = $derived(new Map(transportStore.dataset.stops.map((s) => [s.id, s])));
	let busMap = $derived(new Map(transportStore.dataset.buses.map((b) => [b.id, b])));
	let driverMap = $derived(new Map(transportStore.dataset.drivers.map((d) => [d.id, d])));
	let posMap = $derived(new Map(transportStore.dataset.vehiclePositions.map((p) => [p.tripId, p])));

	let activeLineStops = $derived(
		activeLine ? activeLine.stopIds.map((id) => stopMap.get(id)).filter(Boolean) : []
	);

	let activeLineTrips = $derived(
		activeLine
			? transportStore.dataset.trips
					.filter((tr) => tr.routeType === 'urban' && tr.routeId === activeLine.id)
					.map((trip) => {
						const position = posMap.get(trip.id) ?? null;
						return {
							trip,
							bus: busMap.get(trip.busId) ?? null,
							driver: driverMap.get(trip.driverId) ?? null,
							position,
							etas: estimateStopArrivals(activeLine.stopIds, position?.progress ?? 0, 32)
						};
					})
			: []
	);

	let mapStops = $derived(
		activeLineStops.map((stop, idx) => ({
			id: stop.id,
			label: pickLocalized(stop),
			kind: stop.kind,
			coordinates: stop.coordinates,
			isTerminal: idx === 0 || idx === activeLineStops.length - 1,
			selected: stop.id === selectedStopId
		}))
	);

	let mapBuses = $derived(
		activeLineTrips
			.filter((item) => item.position && item.trip.status !== 'Inactive')
			.map((item) => ({
				tripId: item.trip.id,
				label: item.bus?.label ?? item.trip.id,
				coordinates: /** @type {[number, number]} */ (item.position?.coordinates),
				status: item.trip.status,
				selected: item.trip.id === selectedTripId
			}))
	);

	let inspectedBus = $derived(
		activeLineTrips.find((item) => item.trip.id === selectedTripId) ?? null
	);

	let inspectedStop = $derived(selectedStopId ? (stopMap.get(selectedStopId) ?? null) : null);

	/**
	 * Find the closest active bus ETA for a given stop on this line.
	 * @param {string} stopId
	 */
	function getClosestEtaForStop(stopId) {
		/** @type {{ trip: any, bus: any, driver: any, etaMinutes: number, passed: boolean } | null} */
		let best = null;
		for (const item of activeLineTrips) {
			if (item.trip.status !== 'Running' && item.trip.status !== 'Paused') continue;
			const etaInfo = item.etas[stopId];
			if (!etaInfo) continue;
			if (!etaInfo.passed && (!best || best.passed || etaInfo.etaMinutes < best.etaMinutes)) {
				best = {
					trip: item.trip,
					bus: item.bus,
					driver: item.driver,
					etaMinutes: etaInfo.etaMinutes,
					passed: false
				};
			} else if (!best) {
				best = {
					trip: item.trip,
					bus: item.bus,
					driver: item.driver,
					etaMinutes: 0,
					passed: etaInfo.passed
				};
			}
		}
		return best;
	}

	let inspectedStopEta = $derived(inspectedStop ? getClosestEtaForStop(inspectedStop.id) : null);

	function openBusDetails(tripId, openModal = true) {
		selectedTripId = tripId;
		if (openModal) busDialogOpen = true;
	}

	function openStopDetails(stopId, openModal = true) {
		selectedStopId = stopId;
		if (openModal) stopDialogOpen = true;
	}

	/**
	 * Attach long-press helper while still keeping normal tap/button actions accessible.
	 * @param {() => void} onLongPress
	 */
	function makeLongPressHandlers(onLongPress) {
		/** @type {ReturnType<typeof setTimeout> | null} */
		let timer = null;
		return {
			onpointerdown: () => {
				if (timer) clearTimeout(timer);
				timer = setTimeout(onLongPress, 500);
			},
			onpointerup: () => {
				if (timer) clearTimeout(timer);
			},
			onpointercancel: () => {
				if (timer) clearTimeout(timer);
			},
			onpointerleave: () => {
				if (timer) clearTimeout(timer);
			}
		};
	}

	$effect(() => {
		if (simTimer) {
			clearInterval(simTimer);
			simTimer = null;
		}
		if (autoSimulate && activeLine) {
			simTimer = setInterval(() => {
				if (typeof document !== 'undefined' && document.hidden) return;
				transportStore.tickRunningSimulations(0.04);
			}, 3000);
		}
	});

	onDestroy(() => {
		if (simTimer) clearInterval(simTimer);
	});

	/** @param {string} id */
	async function openLine(id) {
		selectedTripId = '';
		selectedStopId = '';
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		await goto(`${resolve('/passenger/urban')}?line=${encodeURIComponent(id)}`);
	}

	async function closeLine() {
		autoSimulate = false;
		await goto(resolve('/passenger/urban'));
	}

	/** @param {'active' | 'limited' | 'inactive'} status */
	function statusLabel(status) {
		return t(`urban.lineStatus.${status}`);
	}
</script>

<div class="space-y-4">
	{#if activeLine}
		<div class="flex items-center justify-between gap-2">
			<Button variant="ghost" size="sm" class="-ms-2 gap-1.5" onclick={closeLine}>
				<ArrowLeftIcon class="size-4 rtl:rotate-180" />
				<span>{t('urban.backToLines')}</span>
			</Button>
			<Badge variant="outline" class="text-[10px]">{t('app.sampleDemo')}</Badge>
		</div>

		<Card.Root class="py-3">
			<Card.Content class="flex items-center gap-3 px-3.5">
				<span
					class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
					style={`background-color: ${activeLine.color}`}
				>
					{activeLine.code}
				</span>
				<div class="min-w-0 flex-1">
					<h1 class="truncate text-sm font-bold">{pickLocalized(activeLine)}</h1>
					<p class="truncate text-xs text-muted-foreground">
						{preferences.language === 'ar'
							? `${activeLine.originLabelAr} ← ${activeLine.destinationLabelAr}`
							: `${activeLine.originLabelEn} → ${activeLine.destinationLabelEn}`}
					</p>
				</div>
				<Badge variant="secondary" class="shrink-0 text-[10px]">
					{statusLabel(activeLine.status)}
				</Badge>
			</Card.Content>
		</Card.Root>

		<TransitMap
			routeCoordinates={activeLine.geometry.coordinates}
			routeColor={activeLine.color}
			stops={mapStops}
			buses={mapBuses}
			onbusselect={(tripId) => openBusDetails(tripId, true)}
			onstopselect={(stopId) => openStopDetails(stopId, true)}
		/>

		<div class="flex flex-wrap items-center justify-between gap-2">
			<p class="flex-1 text-[11px] leading-snug text-muted-foreground">
				{t('urban.tapOrHoldHint')}
			</p>
			<div class="flex shrink-0 gap-1.5">
				<Button
					type="button"
					variant="outline"
					size="xs"
					onclick={() => transportStore.tickRunningSimulations(0.06)}
				>
					<StepForwardIcon class="size-3.5" />
					<span>{t('urban.simulateStep')}</span>
				</Button>
				<Button
					type="button"
					variant={autoSimulate ? 'default' : 'outline'}
					size="xs"
					onclick={() => (autoSimulate = !autoSimulate)}
				>
					{#if autoSimulate}
						<PauseIcon class="size-3.5" />
						<span>{t('urban.autoSimOn')}</span>
					{:else}
						<PlayIcon class="size-3.5" />
						<span>{t('urban.autoSimOff')}</span>
					{/if}
				</Button>
			</div>
		</div>

		<section class="space-y-2">
			<h2 class="text-sm font-semibold">{t('urban.simulatedBuses')}</h2>
			{#if activeLineTrips.length === 0}
				<StateNotice kind="empty" title={t('urban.noBusesOnLine')} />
			{:else}
				<div class="grid gap-2">
					{#each activeLineTrips as item (item.trip.id)}
						{@const hold = makeLongPressHandlers(() => openBusDetails(item.trip.id, true))}
						<div
							class={[
								'flex items-center justify-between gap-2.5 rounded-xl border bg-card p-3 transition-colors',
								selectedTripId === item.trip.id ? 'border-primary ring-2 ring-primary/20' : ''
							]}
							{...hold}
						>
							<button
								type="button"
								class="flex min-w-0 flex-1 items-center gap-2.5 text-start"
								onclick={() => openBusDetails(item.trip.id, true)}
							>
								<div
									class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary"
								>
									<BusIcon class="size-4" />
								</div>
								<div class="min-w-0">
									<p class="truncate text-xs font-semibold">{item.bus?.label ?? item.trip.busId}</p>
									<p class="truncate text-[11px] text-muted-foreground">
										{preferences.language === 'ar'
											? item.driver?.displayNameAr
											: item.driver?.displayNameEn}
									</p>
								</div>
							</button>

							<div class="flex shrink-0 items-center gap-1.5">
								<Badge variant="secondary" class="text-[10px] tabular-nums">
									{item.trip.status} · {Math.round((item.position?.progress ?? 0) * 100)}%
								</Badge>
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									onclick={() => openBusDetails(item.trip.id, true)}
									aria-label={t('urban.busDetailsTitle')}
								>
									<InfoIcon class="size-3.5" />
								</Button>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</section>

		<section class="space-y-2">
			<h2 class="text-sm font-semibold">{t('urban.orderedStops')}</h2>
			<Card.Root class="py-1">
				<Card.Content class="divide-y px-3 py-0">
					{#each activeLineStops as stop, index (stop.id)}
						{@const eta = getClosestEtaForStop(stop.id)}
						{@const hold = makeLongPressHandlers(() => openStopDetails(stop.id, true))}
						<div class="flex items-center justify-between gap-2 py-2.5" {...hold}>
							<button
								type="button"
								class="flex min-w-0 flex-1 items-center gap-2.5 text-start"
								onclick={() => openStopDetails(stop.id, true)}
							>
								<span
									class={[
										'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums',
										selectedStopId === stop.id
											? 'bg-primary text-primary-foreground'
											: 'bg-muted text-muted-foreground'
									]}
								>
									{index + 1}
								</span>
								<span class="truncate text-xs font-medium">{pickLocalized(stop)}</span>
							</button>

							<button
								type="button"
								class="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground tabular-nums hover:text-foreground"
								onclick={() => openStopDetails(stop.id, true)}
							>
								<ClockIcon class="size-3" />
								{#if !eta}
									<span>—</span>
								{:else if eta.passed}
									<span>{t('urban.stopPassed')}</span>
								{:else}
									<span class="font-semibold text-primary">~{eta.etaMinutes}m</span>
								{/if}
							</button>
						</div>
					{/each}
				</Card.Content>
			</Card.Root>
		</section>
	{:else}
		<div>
			<h1 class="text-lg font-bold tracking-tight">{t('urban.title')}</h1>
			<p class="text-xs text-muted-foreground">{t('urban.selectLineHint')}</p>
		</div>

		<div class="flex gap-1.5">
			<Button
				type="button"
				size="xs"
				variant={!showAllCities ? 'default' : 'outline'}
				onclick={() => (showAllCities = false)}
			>
				{t('urban.cityScope')} ({pickLocalized(selectedCity)})
			</Button>
			<Button
				type="button"
				size="xs"
				variant={showAllCities ? 'default' : 'outline'}
				onclick={() => (showAllCities = true)}
			>
				{t('urban.allCitiesScope')}
			</Button>
		</div>

		{#if visibleLines.length === 0}
			<StateNotice
				kind="empty"
				title={t('passengerHome.noLinesTitle')}
				description={t('passengerHome.noLinesDesc')}
				actionLabel={t('urban.allCitiesScope')}
				onaction={() => (showAllCities = true)}
			/>
		{:else}
			<div class="grid gap-2.5">
				{#each visibleLines as line (line.id)}
					<button
						type="button"
						onclick={() => openLine(line.id)}
						class="flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-start transition-colors outline-none hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring"
					>
						<span
							class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
							style={`background-color: ${line.color}`}
						>
							{line.code}
						</span>
						<div class="min-w-0 flex-1 space-y-0.5">
							<div class="flex items-center gap-2">
								<span class="truncate text-sm font-semibold">{pickLocalized(line)}</span>
								<Badge variant="outline" class="shrink-0 text-[10px]">
									{statusLabel(line.status)}
								</Badge>
							</div>
							<p class="truncate text-xs text-muted-foreground">
								{preferences.language === 'ar'
									? `${line.originLabelAr} ← ${line.destinationLabelAr}`
									: `${line.originLabelEn} → ${line.destinationLabelEn}`}
							</p>
						</div>
						<ChevronRightIcon class="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
					</button>
				{/each}
			</div>
		{/if}
	{/if}
</div>

<Dialog.Root bind:open={busDialogOpen}>
	<Dialog.Content class="max-w-[380px] p-4">
		<Dialog.Header class="text-start">
			<Dialog.Title class="text-base">{t('urban.busDetailsTitle')}</Dialog.Title>
			<Dialog.Description class="text-xs">{t('app.simulated')}</Dialog.Description>
		</Dialog.Header>
		{#if inspectedBus}
			{@const nextStop =
				activeLineStops[
					Math.min(activeLineStops.length - 1, (inspectedBus.position?.currentStopIndex ?? 0) + 1)
				]}
			<div class="space-y-2.5 text-xs">
				<div class="flex justify-between gap-2 border-b pb-2">
					<span class="text-muted-foreground">{t('urban.vehicleLabel')}</span>
					<span class="font-semibold">
						{inspectedBus.bus?.label} · {inspectedBus.bus?.model}
					</span>
				</div>
				<div class="flex justify-between gap-2 border-b pb-2">
					<span class="text-muted-foreground">{t('urban.driverLabel')}</span>
					<span class="font-semibold">
						{preferences.language === 'ar'
							? inspectedBus.driver?.displayNameAr
							: inspectedBus.driver?.displayNameEn}
					</span>
				</div>
				<div class="flex justify-between gap-2 border-b pb-2">
					<span class="text-muted-foreground">{t('urban.seatsLabel')}</span>
					<span class="font-semibold tabular-nums">
						{inspectedBus.trip.availableSeats} / {inspectedBus.bus?.capacity ?? '—'}
					</span>
				</div>
				<div class="flex justify-between gap-2 border-b pb-2">
					<span class="text-muted-foreground">{t('urban.statusLabel')}</span>
					<Badge variant="secondary" class="text-[10px]">{inspectedBus.trip.status}</Badge>
				</div>
				<div class="flex justify-between gap-2 border-b pb-2">
					<span class="text-muted-foreground">{t('urban.progressLabel')}</span>
					<span class="font-semibold tabular-nums">
						{Math.round((inspectedBus.position?.progress ?? 0) * 100)}%
					</span>
				</div>
				{#if nextStop}
					<div class="flex justify-between gap-2">
						<span class="text-muted-foreground">{t('urban.nextStopLabel')}</span>
						<span class="font-semibold">{pickLocalized(nextStop)}</span>
					</div>
				{/if}
			</div>
		{/if}
	</Dialog.Content>
</Dialog.Root>

<Dialog.Root bind:open={stopDialogOpen}>
	<Dialog.Content class="max-w-[380px] p-4">
		<Dialog.Header class="text-start">
			<Dialog.Title class="text-base">{t('urban.stopDetailsTitle')}</Dialog.Title>
			<Dialog.Description class="text-xs">
				{inspectedStop ? pickLocalized(inspectedStop) : ''}
			</Dialog.Description>
		</Dialog.Header>
		{#if inspectedStop}
			{#if !inspectedStopEta}
				<StateNotice kind="info" title={t('urban.noRunningBus')} />
			{:else if inspectedStopEta.passed}
				<StateNotice
					kind="info"
					title={t('urban.stopPassed')}
					description={`${t('urban.vehicleLabel')}: ${inspectedStopEta.bus?.label ?? '—'}`}
				/>
			{:else}
				<div class="space-y-2 rounded-xl border bg-muted/50 p-3 text-xs">
					<div class="flex items-center justify-between gap-2">
						<span class="text-muted-foreground">{t('urban.vehicleLabel')}</span>
						<span class="font-semibold">{inspectedStopEta.bus?.label ?? '—'}</span>
					</div>
					<div class="flex items-center justify-between gap-2">
						<span class="text-muted-foreground">{t('urban.driverLabel')}</span>
						<span class="font-semibold">
							{preferences.language === 'ar'
								? inspectedStopEta.driver?.displayNameAr
								: inspectedStopEta.driver?.displayNameEn}
						</span>
					</div>
					<div class="flex items-center justify-between gap-2">
						<span class="text-muted-foreground">{t('urban.stopDetailsTitle')}</span>
						<Badge class="tabular-nums">
							~{inspectedStopEta.etaMinutes}
							{t('urban.etaMinutes')}
						</Badge>
					</div>
				</div>
			{/if}
		{/if}
	</Dialog.Content>
</Dialog.Root>
