<script>
	import PlayIcon from '@lucide/svelte/icons/play';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import RotateCcwIcon from '@lucide/svelte/icons/rotate-ccw';
	import StepForwardIcon from '@lucide/svelte/icons/step-forward';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { canTransitionTripStatus } from '#lib/domain/validation.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	let actionError = $state('');

	let urbanMap = $derived(new Map(transportStore.dataset.urbanLines.map((l) => [l.id, l])));
	let intercityMap = $derived(
		new Map(transportStore.dataset.intercityRoutes.map((r) => [r.id, r]))
	);
	let busMap = $derived(new Map(transportStore.dataset.buses.map((b) => [b.id, b])));
	let driverMap = $derived(new Map(transportStore.dataset.drivers.map((d) => [d.id, d])));
	let posMap = $derived(new Map(transportStore.dataset.vehiclePositions.map((p) => [p.tripId, p])));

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
</script>

<div class="space-y-4">
	<div class="space-y-1">
		<div class="flex items-center justify-between gap-2">
			<h1 class="text-lg font-bold tracking-tight">{t('admin.monitorTitle')}</h1>
			<Badge variant="secondary" class="text-[10px]">{t('app.simulated')}</Badge>
		</div>
		<p class="text-xs leading-relaxed text-muted-foreground">{t('admin.monitorSubtitle')}</p>
	</div>

	<Button
		type="button"
		size="sm"
		class="w-full"
		onclick={() => transportStore.tickRunningSimulations(0.05)}
	>
		<StepForwardIcon class="size-4" />
		<span>{t('admin.tickAllRunning')}</span>
	</Button>

	{#if actionError}
		<p role="alert" class="text-xs font-medium text-destructive">{actionError}</p>
	{/if}

	{#if transportStore.dataset.trips.length === 0}
		<StateNotice kind="empty" title={t('app.emptyTitle')} />
	{:else}
		<div class="grid gap-3">
			{#each transportStore.dataset.trips as trip (trip.id)}
				{@const route =
					trip.routeType === 'urban' ? urbanMap.get(trip.routeId) : intercityMap.get(trip.routeId)}
				{@const bus = busMap.get(trip.busId)}
				{@const driver = driverMap.get(trip.driverId)}
				{@const pos = posMap.get(trip.id)}
				{@const progressPct = Math.round((pos?.progress ?? 0) * 100)}
				<Card.Root class="py-3">
					<Card.Content class="space-y-2.5 px-3.5 py-0">
						<div class="flex items-start justify-between gap-2">
							<div class="min-w-0">
								<p class="truncate text-xs font-bold">{pickLocalized(route) || trip.routeId}</p>
								<p class="truncate text-[11px] text-muted-foreground">
									{bus?.label ?? trip.busId} ·
									{preferences.language === 'ar' ? driver?.displayNameAr : driver?.displayNameEn}
								</p>
							</div>
							<Badge variant="outline" class="shrink-0 text-[10px]">
								{trip.status} · {progressPct}%
							</Badge>
						</div>

						<input
							type="range"
							min="0"
							max="100"
							step="1"
							value={progressPct}
							aria-label={`Progress ${trip.id}`}
							class="w-full cursor-pointer accent-primary"
							oninput={(e) => {
								const val = Number(/** @type {HTMLInputElement} */ (e.currentTarget).value);
								transportStore.setTripProgress(trip.id, val / 100);
							}}
						/>

						<div class="flex flex-wrap gap-1.5">
							<Button
								type="button"
								size="xs"
								variant="outline"
								disabled={!canTransitionTripStatus(trip.status, 'Running') ||
									trip.status === 'Running'}
								onclick={() => setStatus(trip.id, 'Running')}
							>
								<PlayIcon class="size-3" />
								<span>
									{trip.status === 'Paused' ? t('driver.resumeTrip') : t('driver.startTrip')}
								</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="outline"
								disabled={!canTransitionTripStatus(trip.status, 'Paused') ||
									trip.status === 'Paused'}
								onclick={() => setStatus(trip.id, 'Paused')}
							>
								<PauseIcon class="size-3" />
								<span>{t('driver.pauseTrip')}</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="outline"
								disabled={!canTransitionTripStatus(trip.status, 'Completed') ||
									trip.status === 'Completed'}
								onclick={() => setStatus(trip.id, 'Completed')}
							>
								<CheckCircle2Icon class="size-3" />
								<span>{t('driver.finishTrip')}</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="ghost"
								disabled={!canTransitionTripStatus(trip.status, 'Scheduled') ||
									trip.status === 'Scheduled'}
								onclick={() => setStatus(trip.id, 'Scheduled')}
							>
								<RotateCcwIcon class="size-3" />
								<span>{t('driver.resetScheduled')}</span>
							</Button>
						</div>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>
	{/if}
</div>
