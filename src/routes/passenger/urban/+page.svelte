<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import BusIcon from '@lucide/svelte/icons/bus';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import InfoIcon from '@lucide/svelte/icons/info';
	import CompassIcon from '@lucide/svelte/icons/compass';
	import TransitMap from '#lib/components/map/TransitMap.svelte';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';
	import { computeTripLiveSnapshot } from '#lib/domain/simulation.js';

	let showAllCities = $state(false);
	let selectedTripId = $state('');
	let selectedStopId = $state('');
	let busDialogOpen = $state(false);
	let stopDialogOpen = $state(false);

	onMount(() => transportStore.startLiveClock());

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

	let activeLineStops = $derived(
		/** @type {import('#lib/domain/models.js').Stop[]} */ (
			activeLine ? activeLine.stopIds.map((id) => stopMap.get(id)).filter(Boolean) : []
		)
	);

	let activeLineTrips = $derived.by(() => {
		if (!activeLine) return [];
		const now = transportStore.nowMs;
		return transportStore.dataset.trips
			.filter((tr) => tr.routeType === 'urban' && tr.routeId === activeLine.id)
			.map((trip) => {
				const snapshot = computeTripLiveSnapshot(
					trip,
					activeLine.geometry.coordinates,
					activeLineStops,
					now
				);
				return {
					trip,
					bus: busMap.get(trip.busId) ?? null,
					driver: driverMap.get(trip.driverId) ?? null,
					snapshot,
					etas: snapshot.stopArrivals
				};
			});
	});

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

	let inspectedBus = $derived(
		activeLineTrips.find((item) => item.trip.id === selectedTripId) ?? null
	);

	let inspectedStop = $derived(selectedStopId ? (stopMap.get(selectedStopId) ?? null) : null);

	/**
	 * Find the most relevant active/paused bus arrival info for a given stop on this line.
	 * @param {string} stopId
	 */
	function getClosestEtaForStop(stopId) {
		/** @type {{ trip: any, bus: any, driver: any, snapshot: any, etaMinutes: number | null, etaAvailable: boolean, passed: boolean, status: string, remainingKm: number } | null} */
		let best = null;
		for (const item of activeLineTrips) {
			if (item.snapshot.status === 'Inactive' || item.snapshot.status === 'Scheduled') continue;
			const etaInfo = item.etas[stopId];
			if (!etaInfo) continue;

			const candidate = {
				trip: item.trip,
				bus: item.bus,
				driver: item.driver,
				snapshot: item.snapshot,
				etaMinutes: etaInfo.etaMinutes,
				etaAvailable: etaInfo.etaAvailable,
				passed: etaInfo.passed,
				status: item.snapshot.status,
				remainingKm: etaInfo.remainingKm
			};

			if (!best) {
				best = candidate;
				continue;
			}
			// Prefer running unpassed bus with smallest ETA; fall back to any unpassed bus
			if (
				!candidate.passed &&
				(best.passed ||
					(candidate.etaAvailable &&
						(!best.etaAvailable ||
							(candidate.etaMinutes ?? Infinity) < (best.etaMinutes ?? Infinity))))
			) {
				best = candidate;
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

	/** @param {string} id */
	async function openLine(id) {
		selectedTripId = '';
		selectedStopId = '';
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		await goto(`${resolve('/passenger/urban')}?line=${encodeURIComponent(id)}`);
	}

	async function closeLine() {
		await goto(resolve('/passenger/urban'));
	}

	/** @param {'active' | 'limited' | 'inactive'} status */
	function statusLabel(status) {
		return t(`urban.lineStatus.${status}`);
	}

	/** @param {string | undefined} source */
	function geometrySourceLabel(source) {
		if (source === 'osrm') return t('urban.geometryOsrm');
		if (source === 'manual') return t('urban.geometryManual');
		return t('urban.geometrySchematic');
	}
</script>

<div class="space-y-4">
	{#if activeLine}
		<div class="flex flex-wrap items-center justify-between gap-2">
			<Button variant="ghost" size="sm" class="-ms-2 min-w-0 gap-1.5" onclick={closeLine}>
				<ArrowLeftIcon class="size-4 shrink-0 rtl:rotate-180" />
				<span class="truncate">{t('urban.backToLines')}</span>
			</Button>
			<div class="flex flex-wrap items-center gap-1.5">
				<Badge variant="outline" class="text-[10px]">
					{geometrySourceLabel(activeLine.geometrySource)}
				</Badge>
				<Badge variant="secondary" class="text-[10px]">{t('app.sampleDemo')}</Badge>
			</div>
		</div>

		<Card.Root class="py-3">
			<Card.Content class="min-w-0 flex-row items-center gap-3 px-3.5 py-0">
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

		<p class="text-[11px] leading-snug text-muted-foreground">
			{t('urban.tapOrHoldHint')}
		</p>

		<section class="space-y-2">
			<h2 class="text-sm font-semibold">{t('urban.simulatedBuses')}</h2>
			{#if activeLineTrips.length === 0}
				<StateNotice kind="empty" title={t('urban.noBusesOnLine')} />
			{:else}
				<div class="grid grid-cols-1 gap-2">
					{#each activeLineTrips as item (item.trip.id)}
						{@const hold = makeLongPressHandlers(() => openBusDetails(item.trip.id, true))}
						{@const progressPct = Math.round(item.snapshot.progress * 100)}
						<div
							class={[
								'flex min-w-0 items-center justify-between gap-2 rounded-xl border bg-card p-3 transition-colors',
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
								<div class="min-w-0 flex-1">
									<p class="truncate text-xs font-semibold">{item.bus?.label ?? item.trip.busId}</p>
									<p class="truncate text-[11px] text-muted-foreground">
										{preferences.language === 'ar'
											? item.driver?.displayNameAr
											: item.driver?.displayNameEn}
										· {item.snapshot.speedKmh} km/h
									</p>
								</div>
							</button>

							<div class="flex shrink-0 items-center gap-1">
								<Badge variant="secondary" class="text-[10px] tabular-nums">
									{item.snapshot.status} · {progressPct}%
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
						<button
							type="button"
							class="flex min-h-11 w-full items-center justify-between gap-2 py-2 text-start transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
							onclick={() => openStopDetails(stop.id, true)}
							{...hold}
						>
							<span class="flex min-w-0 flex-1 items-center gap-2.5">
								<span
									class={[
										'inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums',
										selectedStopId === stop.id
											? 'bg-primary text-primary-foreground'
											: 'bg-muted text-muted-foreground'
									]}
								>
									{index + 1}
								</span>
								<span class="truncate text-xs font-medium">{pickLocalized(stop)}</span>
							</span>

							<span
								class="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground tabular-nums"
							>
								<ClockIcon class="size-3 shrink-0" />
								{#if !eta}
									<span>—</span>
								{:else if eta.passed}
									<span>{t('urban.stopPassed')}</span>
								{:else if eta.etaAvailable && eta.etaMinutes !== null}
									<span class="font-semibold text-primary">~{eta.etaMinutes}m</span>
								{:else}
									<span>{t('urban.etaPaused')}</span>
								{/if}
							</span>
						</button>
					{/each}
				</Card.Content>
			</Card.Root>
		</section>
	{:else}
		<div class="space-y-1">
			<h1 class="text-lg font-bold tracking-tight">{t('urban.title')}</h1>
			<p class="text-xs leading-relaxed text-muted-foreground">{t('urban.selectLineHint')}</p>
		</div>

		<div class="flex flex-wrap gap-1.5">
			<Button
				type="button"
				size="xs"
				variant={!showAllCities ? 'default' : 'outline'}
				class="max-w-full min-w-0"
				onclick={() => (showAllCities = false)}
			>
				<span class="truncate">{t('urban.cityScope')} ({pickLocalized(selectedCity)})</span>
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
			<div class="grid grid-cols-1 gap-2.5">
				{#each visibleLines as line (line.id)}
					<button
						type="button"
						onclick={() => openLine(line.id)}
						class="flex w-full min-w-0 items-center gap-3 rounded-xl border bg-card p-3 text-start transition-colors outline-none hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring"
					>
						<span
							class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
							style={`background-color: ${line.color}`}
						>
							{line.code}
						</span>
						<div class="min-w-0 flex-1 space-y-0.5">
							<div class="flex flex-wrap items-center gap-1.5">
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
	<Dialog.Content class="max-h-[85dvh] max-w-[min(calc(100vw-2rem),380px)] overflow-y-auto p-4">
		<Dialog.Header class="text-start">
			<Dialog.Title class="text-base">{t('urban.busDetailsTitle')}</Dialog.Title>
			<Dialog.Description class="text-xs">{t('app.simulated')}</Dialog.Description>
		</Dialog.Header>
		{#if inspectedBus}
			{@const nextStop = activeLineStops[inspectedBus.snapshot.nextStopIndex]}
			<div class="space-y-2.5 text-xs">
				<div class="flex flex-wrap justify-between gap-2 border-b pb-2">
					<span class="text-muted-foreground">{t('urban.vehicleLabel')}</span>
					<span class="min-w-0 text-end font-semibold break-words">
						{inspectedBus.bus?.label} · {inspectedBus.bus?.model}
					</span>
				</div>
				<div class="flex flex-wrap justify-between gap-2 border-b pb-2">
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
					<Badge variant="secondary" class="text-[10px]">{inspectedBus.snapshot.status}</Badge>
				</div>
				<div class="flex justify-between gap-2 border-b pb-2">
					<span class="text-muted-foreground">{t('urban.speedLabel')}</span>
					<span class="inline-flex items-center gap-1 font-semibold tabular-nums">
						<CompassIcon class="size-3.5 text-primary" />
						{inspectedBus.snapshot.speedKmh} km/h ({Math.round(inspectedBus.snapshot.bearingDeg)}°)
					</span>
				</div>
				<div class="flex justify-between gap-2 border-b pb-2">
					<span class="text-muted-foreground">{t('urban.progressLabel')}</span>
					<span class="font-semibold tabular-nums">
						{Math.round(inspectedBus.snapshot.progress * 100)}% ({inspectedBus.snapshot.travelledKm}
						/ {inspectedBus.snapshot.totalKm} km)
					</span>
				</div>
				{#if nextStop}
					<div class="flex flex-wrap justify-between gap-2">
						<span class="text-muted-foreground">{t('urban.nextStopLabel')}</span>
						<span class="font-semibold">{pickLocalized(nextStop)}</span>
					</div>
				{/if}
			</div>
		{/if}
	</Dialog.Content>
</Dialog.Root>

<Dialog.Root bind:open={stopDialogOpen}>
	<Dialog.Content class="max-h-[85dvh] max-w-[min(calc(100vw-2rem),380px)] overflow-y-auto p-4">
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
						<span class="text-muted-foreground">{t('urban.remainingKm')}</span>
						<span class="font-semibold tabular-nums">{inspectedStopEta.remainingKm} km</span>
					</div>
					<div class="flex items-center justify-between gap-2">
						<span class="text-muted-foreground">{t('urban.stopDetailsTitle')}</span>
						{#if inspectedStopEta.etaAvailable && inspectedStopEta.etaMinutes !== null}
							<Badge class="tabular-nums">
								~{inspectedStopEta.etaMinutes}
								{t('urban.etaMinutes')}
							</Badge>
						{:else}
							<Badge variant="outline">{t('urban.etaUnavailable')}</Badge>
						{/if}
					</div>
				</div>
			{/if}
		{/if}
	</Dialog.Content>
</Dialog.Root>
