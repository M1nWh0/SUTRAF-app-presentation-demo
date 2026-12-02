<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ArrowLeftRightIcon from '@lucide/svelte/icons/arrow-left-right';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import UsersIcon from '@lucide/svelte/icons/users';
	import TransitMap from '#lib/components/map/TransitMap.svelte';
	import CityPickerDialog from '#lib/components/passenger/CityPickerDialog.svelte';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';
	import { computeTripLiveSnapshot } from '#lib/domain/simulation.js';

	let fromCityId = $state('city-algiers-centre');
	let toCityId = $state('city-bejaia-centre');
	let pickerTarget = $state(/** @type {'from' | 'to' | null} */ (null));
	let pickerOpen = $state(false);
	let selectedBoardingStopId = $state('');

	onMount(() => transportStore.startLiveClock());

	let selectedTripId = $derived(
		typeof window !== 'undefined' ? (page.url.searchParams.get('trip') ?? '') : ''
	);

	onMount(() => {
		const params = new URLSearchParams(window.location.search);
		const fromParam = params.get('from');
		const toParam = params.get('to');
		if (fromParam) fromCityId = fromParam;
		if (toParam) toCityId = toParam;
	});

	let wilayaMap = $derived(new Map(transportStore.dataset.wilayas.map((w) => [w.id, w])));
	let cityMap = $derived(new Map(transportStore.dataset.cities.map((c) => [c.id, c])));
	let stopMap = $derived(new Map(transportStore.dataset.stops.map((s) => [s.id, s])));
	let busMap = $derived(new Map(transportStore.dataset.buses.map((b) => [b.id, b])));
	let driverMap = $derived(new Map(transportStore.dataset.drivers.map((d) => [d.id, d])));
	let intentMap = $derived(
		new Map(transportStore.dataset.passengerIntents.map((i) => [i.tripId, i]))
	);

	let fromCity = $derived(cityMap.get(fromCityId) ?? null);
	let toCity = $derived(cityMap.get(toCityId) ?? null);
	let sameCityInvalid = $derived(Boolean(fromCityId && toCityId && fromCityId === toCityId));

	let matchingTrips = $derived.by(() => {
		if (!fromCityId || !toCityId || sameCityInvalid) return [];
		const routes = transportStore.dataset.intercityRoutes.filter(
			(r) => r.originCityId === fromCityId && r.destinationCityId === toCityId
		);
		const routeMap = new Map(routes.map((r) => [r.id, r]));
		const now = transportStore.nowMs;
		return transportStore.dataset.trips
			.filter((tr) => tr.routeType === 'intercity' && routeMap.has(tr.routeId))
			.map((trip) => {
				const route = routeMap.get(trip.routeId);
				const stops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
					(route?.stopIds ?? []).map((id) => stopMap.get(id)).filter(Boolean)
				);
				const snapshot = computeTripLiveSnapshot(
					trip,
					route?.geometry.coordinates ?? [],
					stops,
					now
				);
				return {
					trip,
					route,
					bus: busMap.get(trip.busId) ?? null,
					driver: driverMap.get(trip.driverId) ?? null,
					snapshot,
					stops,
					intent: intentMap.get(trip.id) ?? null
				};
			});
	});

	let activeTripDetail = $derived.by(() => {
		if (!selectedTripId) return null;
		const trip = transportStore.dataset.trips.find(
			(tr) => tr.id === selectedTripId && tr.routeType === 'intercity'
		);
		if (!trip) return null;
		const route = transportStore.dataset.intercityRoutes.find((r) => r.id === trip.routeId);
		if (!route) return null;
		const stops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
			route.stopIds.map((id) => stopMap.get(id)).filter(Boolean)
		);
		const snapshot = computeTripLiveSnapshot(
			trip,
			route.geometry.coordinates,
			stops,
			transportStore.nowMs
		);
		return {
			trip,
			route,
			bus: busMap.get(trip.busId) ?? null,
			driver: driverMap.get(trip.driverId) ?? null,
			snapshot,
			stops,
			etas: snapshot.stopArrivals,
			intent: intentMap.get(trip.id) ?? null
		};
	});

	$effect(() => {
		if (activeTripDetail) {
			const currentIntentStop = activeTripDetail.intent?.boardingStopId;
			const validStopIds = activeTripDetail.stops.slice(0, -1).map((s) => s.id);
			if (currentIntentStop && validStopIds.includes(currentIntentStop)) {
				selectedBoardingStopId = currentIntentStop;
			} else if (!selectedBoardingStopId || !validStopIds.includes(selectedBoardingStopId)) {
				selectedBoardingStopId = validStopIds[0] ?? '';
			}
		}
	});

	let mapStops = $derived(
		activeTripDetail
			? activeTripDetail.stops.map((stop, idx) => ({
					id: stop.id,
					label: pickLocalized(stop),
					kind: stop.kind,
					coordinates: stop.coordinates,
					isTerminal: idx === 0 || idx === activeTripDetail.stops.length - 1,
					selected: stop.id === selectedBoardingStopId
				}))
			: []
	);

	let mapBuses = $derived(
		activeTripDetail && activeTripDetail.snapshot.status !== 'Inactive'
			? [
					{
						tripId: activeTripDetail.trip.id,
						label: activeTripDetail.bus?.label ?? activeTripDetail.trip.id,
						coordinates: activeTripDetail.snapshot.coordinates,
						bearingDeg: activeTripDetail.snapshot.bearingDeg,
						status: activeTripDetail.snapshot.status,
						selected: true
					}
				]
			: []
	);

	/** @param {string} cityId */
	function cityWithWilaya(cityId) {
		const city = cityMap.get(cityId);
		if (!city) return t('intercity.selectCityPlaceholder');
		const wilaya = wilayaMap.get(city.wilayaId);
		return wilaya ? `${pickLocalized(city)} (${wilaya.code})` : pickLocalized(city);
	}

	function swapCities() {
		const prevFrom = fromCityId;
		fromCityId = toCityId;
		toCityId = prevFrom;
	}

	/** @param {'from' | 'to'} target */
	function openPicker(target) {
		pickerTarget = target;
		pickerOpen = true;
	}

	/** @param {string} cityId */
	function handleCitySelected(cityId) {
		if (pickerTarget === 'from') fromCityId = cityId;
		if (pickerTarget === 'to') toCityId = cityId;
	}

	/** @param {string} tripId */
	async function openTrip(tripId) {
		selectedBoardingStopId = '';
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		await goto(`${resolve('/passenger/intercity')}?trip=${encodeURIComponent(tripId)}`);
	}

	async function closeTrip() {
		await goto(
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			`${resolve('/passenger/intercity')}?from=${encodeURIComponent(fromCityId)}&to=${encodeURIComponent(toCityId)}`
		);
	}

	function confirmWaiting() {
		if (!activeTripDetail || !selectedBoardingStopId) return;
		transportStore.setPassengerIntent(activeTripDetail.trip.id, selectedBoardingStopId);
	}

	function clearWaiting() {
		if (!activeTripDetail) return;
		transportStore.clearPassengerIntent(activeTripDetail.trip.id);
	}
</script>

<div class="space-y-4">
	{#if activeTripDetail}
		{@const detail = activeTripDetail}
		{@const lastStopIndex = detail.stops.length - 1}
		<div class="flex flex-wrap items-center justify-between gap-2">
			<Button variant="ghost" size="sm" class="-ms-2 gap-1.5" onclick={closeTrip}>
				<ArrowLeftIcon class="size-4 rtl:rotate-180" />
				<span>{t('intercity.backToSearch')}</span>
			</Button>
			<div class="flex flex-wrap items-center gap-1.5">
				<Badge variant="outline" class="text-[10px]">
					{detail.route.geometrySource === 'osrm'
						? t('urban.geometryOsrm')
						: detail.route.geometrySource === 'manual'
							? t('urban.geometryManual')
							: t('urban.geometrySchematic')}
				</Badge>
				<Badge variant="secondary" class="text-[10px]">{t('app.sampleDemo')}</Badge>
			</div>
		</div>

		<Card.Root class="py-3">
			<Card.Content class="space-y-2 px-3.5">
				<div class="flex items-start justify-between gap-2">
					<div class="min-w-0">
						<h1 class="text-sm font-bold">{pickLocalized(detail.route)}</h1>
						<p class="text-xs text-muted-foreground">
							{detail.trip.operatorName} · {detail.bus?.label}
						</p>
					</div>
					<Badge variant="secondary" class="shrink-0 text-[10px]">{detail.snapshot.status}</Badge>
				</div>
				<div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground tabular-nums">
					<span>{t('intercity.departure')}: {detail.trip.departureTime}</span>
					<span>
						{t('intercity.plannedArrival')}:
						{detail.trip.stopTimes[detail.trip.stopTimes.length - 1]?.plannedArrival ?? '—'}
					</span>
					<span>{detail.trip.availableSeats} {t('intercity.seatsAvailable')}</span>
					<span>
						{detail.snapshot.speedKmh} km/h · {Math.round(detail.snapshot.progress * 100)}%
					</span>
				</div>
			</Card.Content>
		</Card.Root>

		<TransitMap
			routeCoordinates={detail.route.geometry.coordinates}
			stops={mapStops}
			buses={mapBuses}
			stopMinZoom={6.5}
			heightClass="h-[240px]"
			onstopselect={(stopId) => {
				const isFinal = detail.stops[lastStopIndex]?.id === stopId;
				if (!isFinal) selectedBoardingStopId = stopId;
			}}
		/>

		<p
			class="rounded-lg border bg-muted/40 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground"
		>
			{t('intercity.plannedVsSimulatedNote')}
		</p>

		<section class="space-y-2.5">
			<h2 class="text-sm font-semibold">{t('intercity.chooseBoardingStop')}</h2>
			<div class="grid grid-cols-1 gap-2">
				{#each detail.stops as stop, idx (stop.id)}
					{@const st = detail.trip.stopTimes.find((item) => item.stopId === stop.id)}
					{@const eta = detail.etas[stop.id]}
					{@const isFinal = idx === lastStopIndex}
					{@const isSelected = selectedBoardingStopId === stop.id}
					<button
						type="button"
						disabled={isFinal}
						onclick={() => (selectedBoardingStopId = stop.id)}
						class={[
							'flex items-center justify-between gap-2 rounded-xl border p-3 text-start transition-colors',
							isSelected
								? 'border-primary bg-primary/8 ring-2 ring-primary/20'
								: isFinal
									? 'cursor-not-allowed bg-muted/40 opacity-80'
									: 'bg-card hover:bg-muted/50'
						]}
					>
						<div class="flex min-w-0 items-center gap-2.5">
							<span
								class={[
									'inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums',
									isSelected
										? 'bg-primary text-primary-foreground'
										: 'bg-muted text-muted-foreground'
								]}
							>
								{idx + 1}
							</span>
							<div class="min-w-0">
								<p class="truncate text-xs font-semibold">{pickLocalized(stop)}</p>
								<p class="text-[11px] text-muted-foreground">
									{#if isFinal}
										{t('intercity.destinationOnlyHint')}
									{:else if isSelected}
										{t('intercity.boardingStopLabel')}
									{:else}
										{stop.kind}
									{/if}
								</p>
							</div>
						</div>

						<div class="shrink-0 text-end text-[11px] tabular-nums">
							<p class="font-medium">
								{t('intercity.plannedTimeLabel')}: {st?.plannedDeparture ||
									st?.plannedArrival ||
									'—'}
							</p>
							{#if detail.snapshot.status === 'Running' || detail.snapshot.status === 'Paused'}
								<p class="text-primary">
									{#if eta?.passed}
										{t('urban.stopPassed')}
									{:else if eta?.etaAvailable && eta.etaMinutes !== null}
										{t('intercity.simulatedEtaLabel')}: ~{eta.etaMinutes}m
									{:else if eta}
										{t('urban.etaPaused')} ({eta.remainingKm} km)
									{/if}
								</p>
							{/if}
						</div>
					</button>
				{/each}
			</div>
		</section>

		<Card.Root>
			<Card.Content class="space-y-3 py-4">
				{#if detail.intent}
					{@const confirmedStop = stopMap.get(detail.intent.boardingStopId)}
					<div class="space-y-1.5 rounded-xl border border-primary/30 bg-primary/10 p-3">
						<div class="flex items-center gap-2">
							<CheckCircle2Icon class="size-4 shrink-0 text-primary" />
							<p class="text-xs font-semibold">{t('intercity.waitingConfirmedTitle')}</p>
						</div>
						<p class="text-xs font-medium">
							{t('intercity.boardingStopLabel')}: {pickLocalized(confirmedStop)}
						</p>
						<p class="text-[11px] leading-relaxed text-muted-foreground">
							{t('intercity.waitingConfirmedDesc')}
						</p>
					</div>
					<div class="flex gap-2">
						{#if selectedBoardingStopId && selectedBoardingStopId !== detail.intent.boardingStopId}
							<Button type="button" size="sm" class="flex-1" onclick={confirmWaiting}>
								{t('intercity.waitHereButton')}
							</Button>
						{/if}
						<Button type="button" variant="outline" size="sm" class="flex-1" onclick={clearWaiting}>
							{t('intercity.clearIntent')}
						</Button>
					</div>
				{:else}
					<Button
						type="button"
						class="w-full"
						disabled={!selectedBoardingStopId}
						onclick={confirmWaiting}
					>
						<MapPinIcon class="size-4" />
						<span>{t('intercity.waitHereButton')}</span>
					</Button>
					<p class="text-center text-[11px] leading-relaxed text-muted-foreground">
						{t('intercity.waitingConfirmedDesc')}
					</p>
				{/if}
			</Card.Content>
		</Card.Root>
	{:else}
		<div class="space-y-1">
			<h1 class="text-lg font-bold tracking-tight">{t('intercity.title')}</h1>
			<p class="text-xs leading-relaxed text-muted-foreground">{t('intercity.subtitle')}</p>
		</div>

		<Card.Root>
			<Card.Content class="space-y-3 py-4">
				<div class="space-y-1.5">
					<span class="text-[11px] font-medium text-muted-foreground">
						{t('intercity.fromLabel')}
					</span>
					<Button
						type="button"
						variant="outline"
						class="w-full justify-between text-xs font-normal"
						onclick={() => openPicker('from')}
					>
						<span class="truncate">
							{fromCity ? cityWithWilaya(fromCity.id) : t('intercity.selectCityPlaceholder')}
						</span>
						<MapPinIcon class="size-3.5 shrink-0 text-primary" />
					</Button>
				</div>

				<div class="flex justify-center">
					<Button
						type="button"
						variant="ghost"
						size="xs"
						class="gap-1.5 text-xs"
						onclick={swapCities}
					>
						<ArrowLeftRightIcon class="size-3.5" />
						<span>{t('intercity.swapCities')}</span>
					</Button>
				</div>

				<div class="space-y-1.5">
					<span class="text-[11px] font-medium text-muted-foreground">
						{t('intercity.toLabel')}
					</span>
					<Button
						type="button"
						variant="outline"
						class="w-full justify-between text-xs font-normal"
						onclick={() => openPicker('to')}
					>
						<span class="truncate">
							{toCity ? cityWithWilaya(toCity.id) : t('intercity.selectCityPlaceholder')}
						</span>
						<MapPinIcon class="size-3.5 shrink-0 text-primary" />
					</Button>
				</div>

				{#if sameCityInvalid}
					<p role="alert" class="text-xs font-medium text-destructive">
						{t('intercity.sameCityError')}
					</p>
				{/if}
			</Card.Content>
		</Card.Root>

		{#if sameCityInvalid}
			<StateNotice kind="error" title={t('intercity.sameCityError')} />
		{:else if !fromCityId || !toCityId}
			<StateNotice kind="info" title={t('intercity.selectBothHint')} />
		{:else if matchingTrips.length === 0}
			<StateNotice
				kind="empty"
				title={t('intercity.noTripsTitle')}
				description={t('intercity.noTripsDesc')}
			/>
		{:else}
			<section class="space-y-2.5">
				<div class="flex items-center justify-between gap-2">
					<h2 class="text-sm font-semibold">{t('intercity.matchingTrips')}</h2>
					<Badge variant="outline" class="text-[10px]">{t('app.sampleDemo')}</Badge>
				</div>

				<div class="grid grid-cols-1 gap-2.5">
					{#each matchingTrips as item (item.trip.id)}
						{@const lastPlanned =
							item.trip.stopTimes[item.trip.stopTimes.length - 1]?.plannedArrival ?? '—'}
						<button
							type="button"
							onclick={() => openTrip(item.trip.id)}
							class="flex w-full flex-col gap-2.5 rounded-xl border bg-card p-3.5 text-start transition-colors outline-none hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring"
						>
							<div class="flex flex-wrap items-start justify-between gap-2">
								<div class="min-w-0 flex-1">
									<p class="truncate text-sm font-semibold">{item.trip.operatorName}</p>
									<p class="truncate text-xs text-muted-foreground">
										{item.bus?.label} · {item.bus?.model}
									</p>
								</div>
								<div class="flex shrink-0 flex-wrap items-center gap-1">
									{#if item.intent}
										<Badge class="max-w-full truncate text-[10px]">
											{t('intercity.waitingConfirmedTitle')}
										</Badge>
									{/if}
									<Badge variant="secondary" class="text-[10px]">{item.snapshot.status}</Badge>
								</div>
							</div>

							<div class="flex items-center justify-between gap-2 text-xs tabular-nums">
								<span class="inline-flex items-center gap-1 font-semibold">
									<ClockIcon class="size-3.5 text-primary" />
									{item.trip.departureTime} → {lastPlanned}
								</span>
								<span class="inline-flex items-center gap-1 text-muted-foreground">
									<UsersIcon class="size-3.5" />
									{item.trip.availableSeats}
									{t('intercity.seatsAvailable')}
								</span>
							</div>

							<div
								class="flex items-center justify-between border-t pt-2 text-[11px] text-muted-foreground"
							>
								<span>
									{Math.max(0, item.stops.length - 2)}
									{t('intercity.intermediateStops')} ·
									{item.route?.distanceKm} km
								</span>
								<ChevronRightIcon class="size-4 rtl:rotate-180" />
							</div>
						</button>
					{/each}
				</div>
			</section>
		{/if}
	{/if}
</div>

<CityPickerDialog
	bind:open={pickerOpen}
	title={pickerTarget === 'from' ? t('intercity.fromLabel') : t('intercity.toLabel')}
	selectedCityId={pickerTarget === 'from' ? fromCityId : toCityId}
	disabledCityId={pickerTarget === 'from' ? toCityId : fromCityId}
	onselect={handleCitySelected}
/>
