<script>
	import { onMount } from 'svelte';
	import PlayIcon from '@lucide/svelte/icons/play';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import RotateCcwIcon from '@lucide/svelte/icons/rotate-ccw';
	import LocateFixedIcon from '@lucide/svelte/icons/locate-fixed';
	import CompassIcon from '@lucide/svelte/icons/compass';
	import GaugeIcon from '@lucide/svelte/icons/gauge';
	import RouteIcon from '@lucide/svelte/icons/route';
	import TransitMap from '#lib/components/map/TransitMap.svelte';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { getDemoAccountByRole } from '#lib/config/demo-accounts.js';
	import { computeTripLiveSnapshot, formatHeadingDirection } from '#lib/domain/simulation.js';
	import { canTransitionTripStatus } from '#lib/domain/validation.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	const demoDriverId = getDemoAccountByRole('driver')?.driverId ?? 'drv-1';

	let selectedTripId = $state('');
	let actionError = $state('');
	let focusTrigger = $state(0);

	onMount(() => transportStore.startLiveClock());

	let driver = $derived(
		transportStore.dataset.drivers.find((d) => d.id === demoDriverId) ??
			transportStore.dataset.drivers[0] ??
			null
	);

	let assignedTrips = $derived(
		driver ? transportStore.dataset.trips.filter((tr) => tr.driverId === driver.id) : []
	);

	$effect(() => {
		if (assignedTrips.length > 0 && !assignedTrips.some((tr) => tr.id === selectedTripId)) {
			selectedTripId = assignedTrips[0].id;
		}
	});

	let activeTrip = $derived(
		assignedTrips.find((tr) => tr.id === selectedTripId) ?? assignedTrips[0] ?? null
	);

	let activeRoute = $derived.by(() => {
		if (!activeTrip) return null;
		return activeTrip.routeType === 'urban'
			? (transportStore.dataset.urbanLines.find((l) => l.id === activeTrip.routeId) ?? null)
			: (transportStore.dataset.intercityRoutes.find((r) => r.id === activeTrip.routeId) ?? null);
	});

	let stopMap = $derived(new Map(transportStore.dataset.stops.map((s) => [s.id, s])));
	let activeStops = $derived(
		/** @type {import('#lib/domain/models.js').Stop[]} */ (
			activeRoute ? activeRoute.stopIds.map((id) => stopMap.get(id)).filter(Boolean) : []
		)
	);

	let activeBus = $derived(
		activeTrip
			? (transportStore.dataset.buses.find((b) => b.id === activeTrip.busId) ?? null)
			: null
	);

	let liveSnapshot = $derived(
		activeTrip && activeRoute
			? computeTripLiveSnapshot(
					activeTrip,
					activeRoute.geometry.coordinates,
					activeStops,
					transportStore.nowMs
				)
			: null
	);

	let currentStopIndex = $derived(liveSnapshot?.currentStopIndex ?? 0);
	let nextStopIndex = $derived(liveSnapshot?.nextStopIndex ?? 0);
	let currentStop = $derived(activeStops[currentStopIndex] ?? null);
	let nextStop = $derived(activeStops[nextStopIndex] ?? null);
	let progressPercent = $derived(Math.round((liveSnapshot?.progress ?? 0) * 100));
	let nextStopEta = $derived(
		nextStop && liveSnapshot ? (liveSnapshot.stopArrivals[nextStop.id] ?? null) : null
	);

	let mapStops = $derived(
		activeStops.map((stop, idx) => ({
			id: stop.id,
			label: pickLocalized(stop),
			kind: stop.kind,
			coordinates: stop.coordinates,
			isTerminal: idx === 0 || idx === activeStops.length - 1,
			selected: idx === nextStopIndex
		}))
	);

	let mapBuses = $derived(
		activeTrip && liveSnapshot
			? [
					{
						tripId: activeTrip.id,
						label: activeBus?.label ?? activeTrip.busId,
						coordinates: liveSnapshot.coordinates,
						bearingDeg: liveSnapshot.bearingDeg,
						status: liveSnapshot.status,
						selected: true
					}
				]
			: []
	);

	/** @param {import('#lib/domain/models.js').TripStatus} nextStatus */
	function handleTransition(nextStatus) {
		if (!activeTrip) return;
		actionError = '';
		try {
			transportStore.transitionTripStatus(activeTrip.id, nextStatus);
		} catch (err) {
			actionError = err instanceof Error ? err.message : 'Transition error';
		}
	}

	function handleReset() {
		if (!activeTrip) return;
		actionError = '';
		try {
			transportStore.resetTripSimulation(activeTrip.id);
		} catch (err) {
			actionError = err instanceof Error ? err.message : 'Reset error';
		}
	}
</script>

<div class="space-y-4">
	<div class="space-y-1.5">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h1 class="text-lg font-bold tracking-tight">{t('driver.consoleTitle')}</h1>
			<Badge variant="secondary" class="text-[10px]">{t('app.simulated')}</Badge>
		</div>
		<p
			class="rounded-xl border bg-muted/50 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground"
		>
			{t('driver.simulatedBanner')}
		</p>
	</div>

	{#if assignedTrips.length === 0}
		<StateNotice
			kind="empty"
			title={t('driver.noTripsTitle')}
			description={t('driver.noTripsDesc')}
		/>
	{:else if activeTrip && activeRoute && liveSnapshot}
		{#if assignedTrips.length > 1}
			<div class="space-y-1.5">
				<p class="text-[11px] font-medium text-muted-foreground">{t('driver.assignedTrips')}</p>
				<div class="flex flex-wrap gap-1.5">
					{#each assignedTrips as tr (tr.id)}
						<Button
							type="button"
							size="xs"
							variant={tr.id === activeTrip.id ? 'default' : 'outline'}
							onclick={() => (selectedTripId = tr.id)}
						>
							<span class="uppercase">{tr.routeType}</span> · {tr.departureTime}
						</Button>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Central Live Driver Map -->
		<section class="space-y-2">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex min-w-0 items-center gap-1.5">
					<RouteIcon class="size-4 shrink-0 text-primary" />
					<h2 class="truncate text-xs font-semibold">{t('driver.mapTitle')}</h2>
				</div>
				<div class="flex shrink-0 items-center gap-1.5">
					<Badge variant="outline" class="text-[10px]">
						{activeRoute.geometrySource === 'osrm'
							? t('urban.geometryOsrm')
							: t('urban.geometrySchematic')}
					</Badge>
					<Button type="button" variant="outline" size="xs" onclick={() => (focusTrigger += 1)}>
						<LocateFixedIcon class="size-3.5" />
						<span>{t('driver.centerOnBus')}</span>
					</Button>
				</div>
			</div>

			<TransitMap
				routeCoordinates={activeRoute.geometry.coordinates}
				routeColor={'color' in activeRoute ? activeRoute.color : '#15803d'}
				stops={mapStops}
				buses={mapBuses}
				focusCoordinates={liveSnapshot.coordinates}
				{focusTrigger}
				stopMinZoom={activeTrip.routeType === 'urban' ? 11.5 : 6.5}
				heightClass="h-[250px]"
			/>
		</section>

		<!-- Assigned Trip & Live Telemetry Summary -->
		<Card.Root>
			<Card.Header class="pb-3">
				<div class="flex flex-wrap items-start justify-between gap-2">
					<div class="min-w-0 flex-1">
						<Card.Title class="text-sm break-words">{pickLocalized(activeRoute)}</Card.Title>
						<Card.Description class="text-xs break-words">
							{t('driver.assignedVehicle')}: {activeBus?.label ?? activeTrip.busId} ({activeBus?.model ??
								'—'})
						</Card.Description>
					</div>
					<Badge class="shrink-0 text-[10px]">{liveSnapshot.status}</Badge>
				</div>
			</Card.Header>
			<Card.Content class="space-y-3 text-xs">
				<!-- Read-only Journey Progress Indicator -->
				<div class="space-y-1.5">
					<div class="flex items-center justify-between gap-2 text-[11px]">
						<span class="font-medium text-muted-foreground">{t('driver.journeyProgress')}</span>
						<span class="font-semibold tabular-nums">
							{progressPercent}% · {liveSnapshot.travelledKm} / {liveSnapshot.totalKm} km
						</span>
					</div>
					<div
						class="h-2 w-full overflow-hidden rounded-full bg-muted"
						role="progressbar"
						aria-valuenow={progressPercent}
						aria-valuemin={0}
						aria-valuemax={100}
						aria-label={t('driver.journeyProgress')}
					>
						<div
							class="h-full rounded-full bg-primary transition-[width] duration-300"
							style={`width: ${progressPercent}%`}
						></div>
					</div>
				</div>

				<div class="grid grid-cols-2 gap-2 rounded-xl border bg-muted/40 p-2.5">
					<div class="min-w-0">
						<p class="text-[10px] text-muted-foreground">{t('driver.directionLabel')}</p>
						<p class="flex items-center gap-1 truncate font-semibold tabular-nums">
							<CompassIcon class="size-3.5 shrink-0 text-primary" />
							<span class="truncate">
								{formatHeadingDirection(liveSnapshot.bearingDeg, preferences.language)}
							</span>
						</p>
					</div>
					<div class="min-w-0">
						<p class="text-[10px] text-muted-foreground">{t('driver.speedLabel')}</p>
						<p class="flex items-center gap-1 truncate font-semibold tabular-nums">
							<GaugeIcon class="size-3.5 shrink-0 text-primary" />
							<span>{liveSnapshot.speedKmh} km/h</span>
						</p>
					</div>
					<div class="min-w-0">
						<p class="text-[10px] text-muted-foreground">{t('driver.currentStop')}</p>
						<p class="truncate font-semibold">{pickLocalized(currentStop) || '—'}</p>
					</div>
					<div class="min-w-0">
						<p class="text-[10px] text-muted-foreground">{t('driver.nextStop')}</p>
						<p class="truncate font-semibold text-primary">
							{pickLocalized(nextStop) || '—'}
							{#if nextStopEta?.etaAvailable && nextStopEta.etaMinutes !== null && !nextStopEta.passed}
								<span class="font-normal text-muted-foreground tabular-nums">
									(~{nextStopEta.etaMinutes}m)
								</span>
							{/if}
						</p>
					</div>
				</div>

				<div
					class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground tabular-nums"
				>
					<span>{t('driver.coordinatesLabel')}</span>
					<span>
						{liveSnapshot.coordinates[1].toFixed(4)}, {liveSnapshot.coordinates[0].toFixed(4)}
					</span>
				</div>
			</Card.Content>
		</Card.Root>

		<!-- Time-Based Simulation Lifecycle Controls (NO sliders or manual position jumps) -->
		<Card.Root>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">{t('driver.tripControls')}</Card.Title>
			</Card.Header>
			<Card.Content class="space-y-3">
				<div class="grid grid-cols-2 gap-2">
					<Button
						type="button"
						size="sm"
						disabled={!canTransitionTripStatus(liveSnapshot.status, 'Running') ||
							liveSnapshot.status === 'Running'}
						onclick={() => handleTransition('Running')}
					>
						<PlayIcon class="size-3.5 shrink-0" />
						<span class="truncate">
							{liveSnapshot.status === 'Paused' ? t('driver.resumeTrip') : t('driver.startTrip')}
						</span>
					</Button>

					<Button
						type="button"
						size="sm"
						variant="outline"
						disabled={!canTransitionTripStatus(liveSnapshot.status, 'Paused') ||
							liveSnapshot.status === 'Paused'}
						onclick={() => handleTransition('Paused')}
					>
						<PauseIcon class="size-3.5 shrink-0" />
						<span class="truncate">{t('driver.pauseTrip')}</span>
					</Button>

					<Button
						type="button"
						size="sm"
						variant="secondary"
						disabled={!canTransitionTripStatus(liveSnapshot.status, 'Completed') ||
							liveSnapshot.status === 'Completed'}
						onclick={() => handleTransition('Completed')}
					>
						<CheckCircle2Icon class="size-3.5 shrink-0" />
						<span class="truncate">{t('driver.finishTrip')}</span>
					</Button>

					<Button
						type="button"
						size="sm"
						variant="outline"
						disabled={liveSnapshot.status === 'Scheduled' && liveSnapshot.travelledKm === 0}
						onclick={handleReset}
					>
						<RotateCcwIcon class="size-3.5 shrink-0" />
						<span class="truncate">{t('driver.resetScheduled')}</span>
					</Button>
				</div>

				{#if actionError}
					<p role="alert" class="text-xs text-destructive">{actionError}</p>
				{/if}
			</Card.Content>
		</Card.Root>

		<Card.Root class="py-2">
			<Card.Content class="divide-y px-3 py-0">
				{#each activeStops as stop, idx (stop.id)}
					{@const eta = liveSnapshot.stopArrivals[stop.id]}
					<div class="flex items-center justify-between gap-2 py-2 text-xs">
						<div class="flex min-w-0 items-center gap-2">
							<span
								class={[
									'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tabular-nums',
									idx <= currentStopIndex
										? 'bg-primary text-primary-foreground'
										: 'bg-muted text-muted-foreground'
								]}
							>
								{idx + 1}
							</span>
							<span class="truncate font-medium">{pickLocalized(stop)}</span>
						</div>
						{#if eta?.passed}
							<Badge variant="outline" class="shrink-0 text-[10px]">{t('urban.stopPassed')}</Badge>
						{:else if eta?.etaAvailable && eta.etaMinutes !== null}
							<Badge variant="secondary" class="shrink-0 text-[10px] tabular-nums">
								~{eta.etaMinutes}m
							</Badge>
						{:else if idx === nextStopIndex}
							<Badge variant="outline" class="shrink-0 text-[10px]">{t('driver.nextStop')}</Badge>
						{/if}
					</div>
				{/each}
			</Card.Content>
		</Card.Root>
	{/if}
</div>
