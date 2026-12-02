<script>
	import { resolve } from '$app/paths';
	import BusIcon from '@lucide/svelte/icons/bus';
	import RouteIcon from '@lucide/svelte/icons/route';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import AreaSelectorSheet from '#lib/components/passenger/AreaSelectorSheet.svelte';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	let areaOpen = $state(false);

	let selectedWilaya = $derived(
		transportStore.dataset.wilayas.find((w) => w.id === preferences.selectedWilayaId) ??
			transportStore.dataset.wilayas[0]
	);

	let selectedCity = $derived(
		transportStore.dataset.cities.find((c) => c.id === preferences.selectedCityId) ??
			transportStore.dataset.cities[0]
	);

	let cityUrbanLines = $derived(
		transportStore.dataset.urbanLines.filter((l) => l.cityId === selectedCity?.id)
	);

	let cityStops = $derived(
		transportStore.dataset.stops.filter((s) => s.cityId === selectedCity?.id).slice(0, 4)
	);

	let cityMap = $derived(new Map(transportStore.dataset.cities.map((c) => [c.id, c])));

	/** @param {string} lineId */
	function activeBusCount(lineId) {
		return transportStore.dataset.trips.filter(
			(tr) => tr.routeType === 'urban' && tr.routeId === lineId && tr.status === 'Running'
		).length;
	}
</script>

<div class="space-y-5">
	<section class="space-y-3 rounded-2xl border bg-card p-4 shadow-xs">
		<div class="flex items-start justify-between gap-2">
			<div class="min-w-0 space-y-1">
				<p class="text-xs text-muted-foreground">{t('area.currentArea')}</p>
				<h1 class="text-lg font-bold tracking-tight">{t('passengerHome.greeting')}</h1>
				<p class="text-xs leading-relaxed text-muted-foreground">
					{t('passengerHome.subGreeting')}
				</p>
			</div>
			<Badge variant="outline" class="shrink-0 text-[10px]">{t('app.sampleDemo')}</Badge>
		</div>

		<div
			class="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/50 px-3 py-2"
		>
			<div class="flex min-w-0 flex-1 items-center gap-2">
				<MapPinIcon class="size-4 shrink-0 text-primary" />
				<div class="min-w-0 flex-1">
					<p class="truncate text-xs font-semibold">{pickLocalized(selectedCity)}</p>
					<p class="truncate text-[11px] text-muted-foreground">
						{t('app.wilayaPrefix')}
						{selectedWilaya?.code} · {pickLocalized(selectedWilaya)}
					</p>
				</div>
			</div>
			<Button
				type="button"
				variant="outline"
				size="xs"
				class="shrink-0"
				onclick={() => (areaOpen = true)}
			>
				{t('area.changeArea')}
			</Button>
		</div>
	</section>

	<section class="grid grid-cols-2 gap-2.5">
		<a
			href={resolve('/passenger/urban')}
			class="flex flex-col justify-between gap-3 rounded-2xl bg-primary p-3.5 text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
		>
			<div class="flex size-9 items-center justify-center rounded-xl bg-primary-foreground/15">
				<BusIcon class="size-5" />
			</div>
			<div class="space-y-0.5">
				<p class="text-sm font-semibold">{t('passengerHome.urbanTitle')}</p>
				<p class="text-[11px] leading-snug text-primary-foreground/85">
					{t('passengerHome.urbanDesc')}
				</p>
			</div>
		</a>

		<a
			href={resolve('/passenger/intercity')}
			class="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-3.5 transition-colors outline-none hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring"
		>
			<div class="flex size-9 items-center justify-center rounded-xl bg-primary/12 text-primary">
				<RouteIcon class="size-5" />
			</div>
			<div class="space-y-0.5">
				<p class="text-sm font-semibold">{t('passengerHome.intercityTitle')}</p>
				<p class="text-[11px] leading-snug text-muted-foreground">
					{t('passengerHome.intercityDesc')}
				</p>
			</div>
		</a>
	</section>

	<section class="space-y-2.5">
		<div class="flex items-center justify-between gap-2">
			<h2 class="text-sm font-semibold">{t('passengerHome.linesInCity')}</h2>
			<a
				href={resolve('/passenger/urban')}
				class="inline-flex min-h-8 items-center gap-0.5 rounded-md px-1 text-xs font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring"
			>
				<span>{t('passengerHome.viewAll')}</span>
				<ChevronRightIcon class="size-3.5 rtl:rotate-180" />
			</a>
		</div>

		{#if cityUrbanLines.length === 0}
			<StateNotice
				kind="empty"
				title={t('passengerHome.noLinesTitle')}
				description={t('passengerHome.noLinesDesc')}
				actionLabel={t('passengerHome.switchToAlgiers')}
				onaction={() => preferences.setArea('wilaya-16', 'city-algiers-centre')}
			/>
		{:else}
			<div class="grid grid-cols-1 gap-2.5">
				{#each cityUrbanLines as line (line.id)}
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={`${resolve('/passenger/urban')}?line=${encodeURIComponent(line.id)}`}
						class="flex min-w-0 items-center gap-3 rounded-xl border bg-card p-3 transition-colors hover:border-primary/50"
					>
						<span
							class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
							style={`background-color: ${line.color}`}
						>
							{line.code}
						</span>
						<div class="min-w-0 flex-1 space-y-0.5">
							<p class="truncate text-sm font-semibold">{pickLocalized(line)}</p>
							<p class="truncate text-xs text-muted-foreground">
								{preferences.language === 'ar'
									? `${line.originLabelAr} ← ${line.destinationLabelAr}`
									: `${line.originLabelEn} → ${line.destinationLabelEn}`}
							</p>
							<p class="text-[11px] text-muted-foreground tabular-nums">
								{line.stopIds.length}
								{t('passengerHome.stopsCount')} · {activeBusCount(line.id)}
								{t('passengerHome.activeBuses')}
							</p>
						</div>
						<ChevronRightIcon class="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/each}
			</div>
		{/if}
	</section>

	{#if cityStops.length > 0}
		<section class="space-y-2.5">
			<h2 class="text-sm font-semibold">{t('passengerHome.nearbyStops')}</h2>
			<Card.Root class="py-2">
				<Card.Content class="divide-y px-3 py-0">
					{#each cityStops as stop (stop.id)}
						<div class="flex items-center justify-between gap-2 py-2.5">
							<div class="flex min-w-0 items-center gap-2">
								<MapPinIcon class="size-3.5 shrink-0 text-muted-foreground" />
								<span class="truncate text-xs font-medium">{pickLocalized(stop)}</span>
							</div>
							<Badge variant="outline" class="shrink-0 text-[10px] capitalize">{stop.kind}</Badge>
						</div>
					{/each}
				</Card.Content>
			</Card.Root>
		</section>
	{/if}

	<section class="space-y-2.5">
		<h2 class="text-sm font-semibold">{t('passengerHome.popularIntercity')}</h2>
		<div class="grid grid-cols-1 gap-2">
			{#each transportStore.dataset.intercityRoutes as route (route.id)}
				{@const origin = cityMap.get(route.originCityId)}
				{@const dest = cityMap.get(route.destinationCityId)}
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a
					href={`${resolve('/passenger/intercity')}?from=${encodeURIComponent(route.originCityId)}&to=${encodeURIComponent(route.destinationCityId)}`}
					class="flex min-w-0 items-center justify-between gap-2 rounded-xl border bg-card p-3 transition-colors hover:border-primary/50"
				>
					<div class="min-w-0">
						<p class="truncate text-xs font-semibold">
							{pickLocalized(origin)} → {pickLocalized(dest)}
						</p>
						<p class="text-[11px] text-muted-foreground tabular-nums">
							{route.stopIds.length}
							{t('passengerHome.stopsCount')} · ~{route.estimatedDurationMin} min
						</p>
					</div>
					<ChevronRightIcon class="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/each}
		</div>
	</section>
</div>

<AreaSelectorSheet bind:open={areaOpen} />
