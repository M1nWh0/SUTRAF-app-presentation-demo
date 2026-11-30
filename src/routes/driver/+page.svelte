<script>
	import PlayIcon from '@lucide/svelte/icons/play';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import RotateCcwIcon from '@lucide/svelte/icons/rotate-ccw';
	import MapIcon from '@lucide/svelte/icons/map';
	import NavigationIcon from '@lucide/svelte/icons/navigation';
	import TransitMap from '#lib/components/map/TransitMap.svelte';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { getDemoAccountByRole } from '#lib/config/demo-accounts.js';
	import { canTransitionTripStatus } from '#lib/domain/validation.js';
	import { pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	const demoDriverId = getDemoAccountByRole('driver')?.driverId ?? 'drv-1';

	let selectedTripId = $state('');
	let showMapPreview = $state(false);
	let actionError = $state('');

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
		activeRoute ? activeRoute.stopIds.map((id) => stopMap.get(id)).filter(Boolean) : []
	);

	let activeBus = $derived(
		activeTrip
			? (transportStore.dataset.buses.find((b) => b.id === activeTrip.busId) ?? null)
			: null
	);

	let activePos = $derived(
		activeTrip
			? (transportStore.dataset.vehiclePositions.find((p) => p.tripId === activeTrip.id) ?? null)
			: null
	);

	let currentStopIndex = $derived(activePos?.currentStopIndex ?? 0);
	let currentStop = $derived(activeStops[currentStopIndex] ?? null);
	let nextStop = $derived(
		activeStops[Math.min(activeStops.length - 1, currentStopIndex + 1)] ?? null
	);
	let progressPercent = $derived(Math.round((activePos?.progress ?? 0) * 100));

	let mapStops = $derived(
		activeStops.map((stop, idx) => ({
			id: stop.id,
			label: pickLocalized(stop),
			kind: stop.kind,
			coordinates: stop.coordinates,
			isTerminal: idx === 0 || idx === activeStops.length - 1,
			selected: idx === currentStopIndex + 1
		}))
	);

	let mapBuses = $derived(
		activeTrip && activePos
			? [
					{
						tripId: activeTrip.id,
						label: activeBus?.label ?? activeTrip.busId,
						coordinates: activePos.coordinates,
						status: activeTrip.status,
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

	/** @param {number} nextProgress */
	function updateProgress(nextProgress) {
		if (!activeTrip) return;
		actionError = '';
		transportStore.setTripProgress(activeTrip.id, nextProgress);
	}

	function advanceToNextStop() {
		if (!activeTrip || activeStops.length < 2) return;
		const denom = activeStops.length - 1;
		const targetIdx = Math.min(denom, currentStopIndex + 1);
		updateProgress(targetIdx / denom);
	}
</script>

<div class="space-y-4">
	<div class="space-y-1.5">
		<div class="flex items-center justify-between gap-2">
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
	{:else if activeTrip && activeRoute}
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

		<Card.Root>
			<Card.Header class="pb-3">
				<div class="flex items-start justify-between gap-2">
					<div class="min-w-0">
						<Card.Title class="truncate text-sm">{pickLocalized(activeRoute)}</Card.Title>
						<Card.Description class="text-xs">
							{t('driver.assignedVehicle')}: {activeBus?.label ?? activeTrip.busId} ({activeBus?.model ??
								'—'})
						</Card.Description>
					</div>
					<Badge class="shrink-0 text-[10px]">{activeTrip.status}</Badge>
				</div>
			</Card.Header>
			<Card.Content class="space-y-2.5 text-xs">
				<div class="grid grid-cols-2 gap-2 rounded-xl border bg-muted/40 p-2.5">
					<div class="min-w-0">
						<p class="text-[10px] text-muted-foreground">{t('driver.currentStop')}</p>
						<p class="truncate font-semibold">{pickLocalized(currentStop) || '—'}</p>
					</div>
					<div class="min-w-0">
						<p class="text-[10px] text-muted-foreground">{t('driver.nextStop')}</p>
						<p class="truncate font-semibold text-primary">{pickLocalized(nextStop) || '—'}</p>
					</div>
				</div>

				{#if activePos}
					<div
						class="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums"
					>
						<span>{t('driver.coordinatesLabel')}</span>
						<span>
							{activePos.coordinates[1].toFixed(4)}, {activePos.coordinates[0].toFixed(4)}
						</span>
					</div>
				{/if}
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">{t('driver.tripControls')}</Card.Title>
			</Card.Header>
			<Card.Content class="space-y-3">
				<div class="grid grid-cols-2 gap-2">
					<Button
						type="button"
						size="sm"
						disabled={!canTransitionTripStatus(activeTrip.status, 'Running') ||
							activeTrip.status === 'Running'}
						onclick={() => handleTransition('Running')}
					>
						<PlayIcon class="size-3.5" />
						<span>
							{activeTrip.status === 'Paused' ? t('driver.resumeTrip') : t('driver.startTrip')}
						</span>
					</Button>

					<Button
						type="button"
						size="sm"
						variant="outline"
						disabled={!canTransitionTripStatus(activeTrip.status, 'Paused') ||
							activeTrip.status === 'Paused'}
						onclick={() => handleTransition('Paused')}
					>
						<PauseIcon class="size-3.5" />
						<span>{t('driver.pauseTrip')}</span>
					</Button>

					<Button
						type="button"
						size="sm"
						variant="secondary"
						disabled={!canTransitionTripStatus(activeTrip.status, 'Completed') ||
							activeTrip.status === 'Completed'}
						onclick={() => handleTransition('Completed')}
					>
						<CheckCircle2Icon class="size-3.5" />
						<span>{t('driver.finishTrip')}</span>
					</Button>

					<Button
						type="button"
						size="sm"
						variant="outline"
						disabled={!canTransitionTripStatus(activeTrip.status, 'Scheduled') ||
							activeTrip.status === 'Scheduled'}
						onclick={() => handleTransition('Scheduled')}
					>
						<RotateCcwIcon class="size-3.5" />
						<span>{t('driver.resetScheduled')}</span>
					</Button>
				</div>

				{#if actionError}
					<p role="alert" class="text-xs text-destructive">{actionError}</p>
				{/if}
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-2">
				<div class="flex items-center justify-between gap-2">
					<Card.Title class="text-sm">{t('driver.progressControl')}</Card.Title>
					<Badge variant="outline" class="text-xs tabular-nums">{progressPercent}%</Badge>
				</div>
			</Card.Header>
			<Card.Content class="space-y-3">
				<input
					type="range"
					min="0"
					max="100"
					step="1"
					value={progressPercent}
					aria-label={t('driver.progressControl')}
					class="w-full cursor-pointer accent-primary"
					oninput={(e) => {
						const val = Number(/** @type {HTMLInputElement} */ (e.currentTarget).value);
						updateProgress(val / 100);
					}}
				/>

				<div class="flex flex-wrap gap-1.5">
					<Button
						type="button"
						variant="outline"
						size="xs"
						disabled={progressPercent <= 0}
						onclick={() => updateProgress((activePos?.progress ?? 0) - 0.1)}
					>
						{t('driver.stepBack')}
					</Button>
					<Button
						type="button"
						variant="outline"
						size="xs"
						disabled={progressPercent >= 100}
						onclick={() => updateProgress((activePos?.progress ?? 0) + 0.1)}
					>
						{t('driver.stepForward')}
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="xs"
						class="flex-1"
						disabled={progressPercent >= 100}
						onclick={advanceToNextStop}
					>
						<NavigationIcon class="size-3" />
						<span>{t('driver.nextStopJump')}</span>
					</Button>
				</div>
			</Card.Content>
		</Card.Root>

		<div class="space-y-2">
			<div class="flex items-center justify-between gap-2">
				<span class="flex items-center gap-1.5 text-xs font-semibold">
					<MapIcon class="size-4 text-primary" />
					{t('driver.toggleMapPreview')}
				</span>
				<Button
					type="button"
					variant="outline"
					size="xs"
					onclick={() => (showMapPreview = !showMapPreview)}
				>
					{showMapPreview ? t('driver.hideMap') : t('driver.showMap')}
				</Button>
			</div>

			{#if showMapPreview}
				<TransitMap
					routeCoordinates={activeRoute.geometry.coordinates}
					routeColor={'color' in activeRoute ? activeRoute.color : '#15803d'}
					stops={mapStops}
					buses={mapBuses}
					stopMinZoom={activeTrip.routeType === 'urban' ? 11.5 : 6.5}
					heightClass="h-[220px]"
				/>
			{/if}
		</div>

		<Card.Root class="py-2">
			<Card.Content class="divide-y px-3 py-0">
				{#each activeStops as stop, idx (stop.id)}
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
						{#if idx === currentStopIndex + 1}
							<Badge variant="secondary" class="text-[10px]">{t('driver.nextStop')}</Badge>
						{/if}
					</div>
				{/each}
			</Card.Content>
		</Card.Root>
	{/if}
</div>
