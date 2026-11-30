<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import BusIcon from '@lucide/svelte/icons/bus';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';
	import { estimateStopArrivals } from '#lib/domain/geometry.js';

	let showAllCities = $state(false);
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

	/** @param {string} id */
	async function openLine(id) {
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

		<Card.Root>
			<Card.Header class="pb-3">
				<div class="flex items-center gap-3">
					<span
						class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
						style={`background-color: ${activeLine.color}`}
					>
						{activeLine.code}
					</span>
					<div class="min-w-0 flex-1">
						<Card.Title class="truncate text-base">{pickLocalized(activeLine)}</Card.Title>
						<Card.Description class="truncate text-xs">
							{preferences.language === 'ar'
								? `${activeLine.originLabelAr} ← ${activeLine.destinationLabelAr}`
								: `${activeLine.originLabelEn} → ${activeLine.destinationLabelEn}`}
						</Card.Description>
					</div>
				</div>
			</Card.Header>
		</Card.Root>

		<section class="space-y-2">
			<h2 class="text-sm font-semibold">{t('urban.simulatedBuses')}</h2>
			{#if activeLineTrips.length === 0}
				<StateNotice kind="empty" title={t('urban.noBusesOnLine')} />
			{:else}
				<div class="grid gap-2">
					{#each activeLineTrips as item (item.trip.id)}
						<div class="flex items-center justify-between gap-3 rounded-xl border bg-card p-3">
							<div class="flex min-w-0 items-center gap-2.5">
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
							</div>
							<div class="text-end">
								<Badge variant="secondary" class="text-[10px]">
									{t('app.simulated')} · {Math.round((item.position?.progress ?? 0) * 100)}%
								</Badge>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</section>

		<section class="space-y-2">
			<h2 class="text-sm font-semibold">{t('urban.orderedStops')}</h2>
			<Card.Root class="py-2">
				<Card.Content class="divide-y px-3 py-0">
					{#each activeLineStops as stop, index (stop.id)}
						<div class="flex items-center justify-between gap-2 py-2.5">
							<div class="flex min-w-0 items-center gap-2.5">
								<span
									class="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground tabular-nums"
								>
									{index + 1}
								</span>
								<span class="truncate text-xs font-medium">{pickLocalized(stop)}</span>
							</div>
							<Badge variant="outline" class="shrink-0 text-[10px] capitalize">{stop.kind}</Badge>
						</div>
					{/each}
				</Card.Content>
			</Card.Root>
		</section>
	{:else}
		<div class="flex items-center justify-between gap-2">
			<div>
				<h1 class="text-lg font-bold tracking-tight">{t('urban.title')}</h1>
				<p class="text-xs text-muted-foreground">{t('urban.selectLineHint')}</p>
			</div>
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
