<script>
	import PlusIcon from '@lucide/svelte/icons/plus';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import ConfirmDialog from '#lib/components/shell/ConfirmDialog.svelte';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	let activeTab = $state('buses');
	let formError = $state('');
	let formSuccess = $state('');

	let confirmOpen = $state(false);
	let pendingDelete = $state(
		/** @type {{ kind: 'bus' | 'driver' | 'trip', id: string } | null} */ (null)
	);

	// --- Bus form state ---
	let editingBus = $state(false);
	let busId = $state('');
	let busLabel = $state('');
	let busModel = $state('');
	let busCapacity = $state('40');
	let busStatus = $state(/** @type {'active' | 'maintenance' | 'idle'} */ ('active'));
	let busNotes = $state('');

	// --- Driver form state ---
	let editingDriver = $state(false);
	let driverId = $state('');
	let driverNameEn = $state('');
	let driverNameAr = $state('');
	let driverAvatar = $state('DR');
	let driverContact = $state('');
	let driverLicense = $state('Category D — Passenger');

	// --- Trip form state ---
	let editingTrip = $state(false);
	let tripId = $state('');
	let tripRouteType = $state(/** @type {'urban' | 'intercity'} */ ('urban'));
	let tripRouteId = $state('');
	let tripBusId = $state('');
	let tripDriverId = $state('');
	let tripOperator = $state('SUTRAF Demo');
	let tripDeparture = $state('09:30');
	let tripSeats = $state('35');
	let tripStatus = $state(/** @type {import('#lib/domain/models.js').TripStatus} */ ('Scheduled'));
	let tripStopTimes = $state(/** @type {import('#lib/domain/models.js').StopTime[]} */ ([]));

	let stopMap = $derived(new Map(transportStore.dataset.stops.map((s) => [s.id, s])));
	let busMap = $derived(new Map(transportStore.dataset.buses.map((b) => [b.id, b])));
	let driverMap = $derived(new Map(transportStore.dataset.drivers.map((d) => [d.id, d])));
	let urbanMap = $derived(new Map(transportStore.dataset.urbanLines.map((l) => [l.id, l])));
	let intercityMap = $derived(
		new Map(transportStore.dataset.intercityRoutes.map((r) => [r.id, r]))
	);

	let availableRoutes = $derived(
		tripRouteType === 'urban'
			? transportStore.dataset.urbanLines
			: transportStore.dataset.intercityRoutes
	);

	function clearFeedback() {
		formError = '';
		formSuccess = '';
	}

	function syncStopTimesFromRoute(routeType, routeId) {
		const route = routeType === 'urban' ? urbanMap.get(routeId) : intercityMap.get(routeId);
		if (!route) {
			tripStopTimes = [];
			return;
		}
		tripStopTimes = route.stopIds.map((stopId, idx) => ({
			stopId,
			plannedArrival: idx === 0 ? tripDeparture : `+${idx * 15}m`,
			plannedDeparture:
				idx === route.stopIds.length - 1
					? `+${idx * 15}m`
					: idx === 0
						? tripDeparture
						: `+${idx * 15 + 5}m`
		}));
	}

	// --- Bus handlers ---
	function startNewBus() {
		clearFeedback();
		editingBus = true;
		busId = '';
		busLabel = '';
		busModel = '';
		busCapacity = '40';
		busStatus = 'active';
		busNotes = '';
	}

	/** @param {import('#lib/domain/models.js').Bus} bus */
	function startEditBus(bus) {
		clearFeedback();
		editingBus = true;
		busId = bus.id;
		busLabel = bus.label;
		busModel = bus.model;
		busCapacity = String(bus.capacity);
		busStatus = bus.status;
		busNotes = bus.notes;
	}

	function handleSaveBus(e) {
		e.preventDefault();
		clearFeedback();
		try {
			transportStore.saveBus({
				id: busId || undefined,
				label: busLabel.trim(),
				model: busModel.trim(),
				capacity: Number(busCapacity),
				status: busStatus,
				notes: busNotes.trim()
			});
			editingBus = false;
			formSuccess = t('admin.savedNotice');
		} catch (err) {
			formError = err instanceof Error ? err.message : 'Unable to save bus.';
		}
	}

	// --- Driver handlers ---
	function startNewDriver() {
		clearFeedback();
		editingDriver = true;
		driverId = '';
		driverNameEn = '';
		driverNameAr = '';
		driverAvatar = 'DR';
		driverContact = 'Radio #400 · Demo';
		driverLicense = 'Category D — Passenger';
	}

	/** @param {import('#lib/domain/models.js').Driver} drv */
	function startEditDriver(drv) {
		clearFeedback();
		editingDriver = true;
		driverId = drv.id;
		driverNameEn = drv.displayNameEn;
		driverNameAr = drv.displayNameAr;
		driverAvatar = drv.avatar;
		driverContact = drv.contactLabel;
		driverLicense = drv.licenseCategory;
	}

	function handleSaveDriver(e) {
		e.preventDefault();
		clearFeedback();
		try {
			const existing = transportStore.dataset.drivers.find((d) => d.id === driverId);
			transportStore.saveDriver({
				id: driverId || undefined,
				displayNameEn: driverNameEn.trim(),
				displayNameAr: driverNameAr.trim() || driverNameEn.trim(),
				avatar: driverAvatar.trim().slice(0, 2).toUpperCase() || 'DR',
				contactLabel: driverContact.trim(),
				licenseCategory: driverLicense.trim(),
				assignedTripIds: existing?.assignedTripIds ?? []
			});
			editingDriver = false;
			formSuccess = t('admin.savedNotice');
		} catch (err) {
			formError = err instanceof Error ? err.message : 'Unable to save driver.';
		}
	}

	// --- Trip handlers ---
	function startNewTrip() {
		clearFeedback();
		editingTrip = true;
		tripId = '';
		tripRouteType = 'urban';
		const firstRoute = transportStore.dataset.urbanLines[0];
		tripRouteId = firstRoute?.id ?? '';
		tripBusId = transportStore.dataset.buses[0]?.id ?? '';
		tripDriverId = transportStore.dataset.drivers[0]?.id ?? '';
		tripOperator = 'SUTRAF Demo';
		tripDeparture = '09:30';
		tripSeats = String(transportStore.dataset.buses[0]?.capacity ?? 40);
		tripStatus = 'Scheduled';
		syncStopTimesFromRoute('urban', tripRouteId);
	}

	/** @param {import('#lib/domain/models.js').Trip} trip */
	function startEditTrip(trip) {
		clearFeedback();
		editingTrip = true;
		tripId = trip.id;
		tripRouteType = trip.routeType;
		tripRouteId = trip.routeId;
		tripBusId = trip.busId;
		tripDriverId = trip.driverId;
		tripOperator = trip.operatorName;
		tripDeparture = trip.departureTime;
		tripSeats = String(trip.availableSeats);
		tripStatus = trip.status;
		tripStopTimes = trip.stopTimes.map((st) => ({ ...st }));
	}

	function handleSaveTrip(e) {
		e.preventDefault();
		clearFeedback();
		try {
			transportStore.saveTrip({
				id: tripId || undefined,
				routeType: tripRouteType,
				routeId: tripRouteId,
				busId: tripBusId,
				driverId: tripDriverId,
				operatorName: tripOperator.trim() || 'SUTRAF Demo',
				departureTime: tripDeparture.trim() || '09:00',
				stopTimes: tripStopTimes,
				availableSeats: Number(tripSeats),
				status: tripStatus
			});
			editingTrip = false;
			formSuccess = t('admin.savedNotice');
		} catch (err) {
			formError = err instanceof Error ? err.message : 'Unable to save trip.';
		}
	}

	/**
	 * @param {'bus' | 'driver' | 'trip'} kind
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
			if (pendingDelete.kind === 'bus') transportStore.deleteBus(pendingDelete.id);
			if (pendingDelete.kind === 'driver') transportStore.deleteDriver(pendingDelete.id);
			if (pendingDelete.kind === 'trip') transportStore.deleteTrip(pendingDelete.id);
			formSuccess = t('admin.savedNotice');
		} catch (err) {
			formError = err instanceof Error ? err.message : 'Delete failed.';
		}
		pendingDelete = null;
	}
</script>

<div class="space-y-4">
	<h1 class="text-lg font-bold tracking-tight">{t('admin.fleetTitle')}</h1>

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
			<Tabs.Trigger value="buses" class="text-xs">{t('admin.tabBuses')}</Tabs.Trigger>
			<Tabs.Trigger value="drivers" class="text-xs">{t('admin.tabDrivers')}</Tabs.Trigger>
			<Tabs.Trigger value="trips" class="text-xs">{t('admin.tabTrips')}</Tabs.Trigger>
		</Tabs.List>

		<!-- BUSES -->
		<Tabs.Content value="buses" class="space-y-3 pt-3">
			{#if editingBus}
				<Card.Root>
					<Card.Content class="py-4">
						<form onsubmit={handleSaveBus} class="space-y-3 text-xs">
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.busLabel')}</Label>
								<Input
									bind:value={busLabel}
									placeholder="STF-405 (16)"
									class="h-8 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.busModel')}</Label>
								<Input
									bind:value={busModel}
									placeholder="Yutong City 12m"
									class="h-8 text-xs"
									required
								/>
							</div>
							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.busCapacity')}</Label>
									<Input
										type="number"
										min="1"
										bind:value={busCapacity}
										class="h-8 text-xs"
										required
									/>
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.statusLabel')}</Label>
									<select
										bind:value={busStatus}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										<option value="active">active</option>
										<option value="idle">idle</option>
										<option value="maintenance">maintenance</option>
									</select>
								</div>
							</div>
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.busNotes')}</Label>
								<Input bind:value={busNotes} class="h-8 text-xs" />
							</div>
							<div class="flex gap-2">
								<Button
									type="button"
									variant="outline"
									size="sm"
									class="flex-1"
									onclick={() => (editingBus = false)}
								>
									{t('app.cancel')}
								</Button>
								<Button type="submit" size="sm" class="flex-1">{t('admin.saveBus')}</Button>
							</div>
						</form>
					</Card.Content>
				</Card.Root>
			{:else}
				<Button type="button" size="sm" class="w-full" onclick={startNewBus}>
					<PlusIcon class="size-4" />
					<span>{t('admin.createButton')}</span>
				</Button>
				<div class="grid gap-2">
					{#each transportStore.dataset.buses as bus (bus.id)}
						<Card.Root class="py-2.5">
							<Card.Content class="flex items-center justify-between gap-2 px-3 py-0">
								<div class="min-w-0">
									<div class="flex items-center gap-1.5">
										<p class="truncate text-xs font-semibold">{bus.label}</p>
										<Badge variant="outline" class="text-[10px]">{bus.status}</Badge>
									</div>
									<p class="truncate text-[11px] text-muted-foreground tabular-nums">
										{bus.model} · {bus.capacity} seats
									</p>
								</div>
								<div class="flex shrink-0 gap-1">
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => startEditBus(bus)}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('bus', bus.id)}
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

		<!-- DRIVERS -->
		<Tabs.Content value="drivers" class="space-y-3 pt-3">
			{#if editingDriver}
				<Card.Root>
					<Card.Content class="py-4">
						<form onsubmit={handleSaveDriver} class="space-y-3 text-xs">
							<div class="grid grid-cols-3 gap-2">
								<div class="col-span-2 space-y-1">
									<Label class="text-[11px]">{t('admin.driverNameEn')}</Label>
									<Input
										bind:value={driverNameEn}
										placeholder="Amine Ziani (Demo)"
										class="h-8 text-xs"
										required
									/>
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.driverAvatar')}</Label>
									<Input bind:value={driverAvatar} maxlength={2} class="h-8 text-xs" />
								</div>
							</div>
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.driverNameAr')}</Label>
								<Input
									bind:value={driverNameAr}
									placeholder="أمين زياني (تجريبي)"
									class="h-8 text-xs"
								/>
							</div>
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.driverContact')}</Label>
								<Input bind:value={driverContact} class="h-8 text-xs" required />
							</div>
							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.driverLicense')}</Label>
								<Input bind:value={driverLicense} class="h-8 text-xs" />
							</div>
							<div class="flex gap-2">
								<Button
									type="button"
									variant="outline"
									size="sm"
									class="flex-1"
									onclick={() => (editingDriver = false)}
								>
									{t('app.cancel')}
								</Button>
								<Button type="submit" size="sm" class="flex-1">{t('admin.saveDriver')}</Button>
							</div>
						</form>
					</Card.Content>
				</Card.Root>
			{:else}
				<Button type="button" size="sm" class="w-full" onclick={startNewDriver}>
					<PlusIcon class="size-4" />
					<span>{t('admin.createButton')}</span>
				</Button>
				<div class="grid gap-2">
					{#each transportStore.dataset.drivers as drv (drv.id)}
						<Card.Root class="py-2.5">
							<Card.Content class="flex items-center justify-between gap-2 px-3 py-0">
								<div class="flex min-w-0 items-center gap-2.5">
									<span
										class="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[11px] font-bold text-primary"
									>
										{drv.avatar}
									</span>
									<div class="min-w-0">
										<p class="truncate text-xs font-semibold">
											{preferences.language === 'ar' ? drv.displayNameAr : drv.displayNameEn}
										</p>
										<p class="truncate text-[11px] text-muted-foreground">{drv.contactLabel}</p>
									</div>
								</div>
								<div class="flex shrink-0 gap-1">
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => startEditDriver(drv)}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('driver', drv.id)}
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

		<!-- TRIPS & ASSIGNMENTS -->
		<Tabs.Content value="trips" class="space-y-3 pt-3">
			{#if editingTrip}
				<Card.Root>
					<Card.Content class="py-4">
						<form onsubmit={handleSaveTrip} class="space-y-3 text-xs">
							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.tripRouteType')}</Label>
									<select
										bind:value={tripRouteType}
										onchange={() => {
											const list =
												tripRouteType === 'urban'
													? transportStore.dataset.urbanLines
													: transportStore.dataset.intercityRoutes;
											tripRouteId = list[0]?.id ?? '';
											syncStopTimesFromRoute(tripRouteType, tripRouteId);
										}}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										<option value="urban">urban</option>
										<option value="intercity">intercity</option>
									</select>
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.statusLabel')}</Label>
									<select
										bind:value={tripStatus}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										<option value="Scheduled">Scheduled</option>
										<option value="Running">Running</option>
										<option value="Paused">Paused</option>
										<option value="Completed">Completed</option>
										<option value="Inactive">Inactive</option>
									</select>
								</div>
							</div>

							<div class="space-y-1">
								<Label class="text-[11px]">{t('admin.tripRoute')}</Label>
								<select
									bind:value={tripRouteId}
									onchange={() => syncStopTimesFromRoute(tripRouteType, tripRouteId)}
									class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
								>
									{#each availableRoutes as route (route.id)}
										<option value={route.id}>{pickLocalized(route)}</option>
									{/each}
								</select>
							</div>

							<div class="grid grid-cols-2 gap-2">
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.tripBus')}</Label>
									<select
										bind:value={tripBusId}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each transportStore.dataset.buses as bus (bus.id)}
											<option value={bus.id}>{bus.label}</option>
										{/each}
									</select>
								</div>
								<div class="space-y-1">
									<Label class="text-[11px]">{t('admin.tripDriver')}</Label>
									<select
										bind:value={tripDriverId}
										class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
									>
										{#each transportStore.dataset.drivers as drv (drv.id)}
											<option value={drv.id}>
												{preferences.language === 'ar' ? drv.displayNameAr : drv.displayNameEn}
											</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="grid grid-cols-3 gap-2">
								<div class="col-span-1 space-y-1">
									<Label class="text-[11px]">{t('admin.tripDeparture')}</Label>
									<Input bind:value={tripDeparture} class="h-8 text-xs" />
								</div>
								<div class="col-span-1 space-y-1">
									<Label class="text-[11px]">{t('admin.tripSeats')}</Label>
									<Input type="number" min="0" bind:value={tripSeats} class="h-8 text-xs" />
								</div>
								<div class="col-span-1 space-y-1">
									<Label class="text-[11px]">{t('admin.tripOperator')}</Label>
									<Input bind:value={tripOperator} class="h-8 text-xs" />
								</div>
							</div>

							{#if tripStopTimes.length > 0}
								<div class="space-y-2 rounded-xl border p-2.5">
									<p class="font-semibold">{t('admin.stopTimesTitle')}</p>
									<div class="space-y-1.5">
										{#each tripStopTimes as st, i (st.stopId)}
											<div class="grid grid-cols-3 items-center gap-1.5">
												<span class="truncate text-[11px] font-medium">
													{i + 1}. {pickLocalized(stopMap.get(st.stopId))}
												</span>
												<Input
													bind:value={st.plannedArrival}
													placeholder={t('admin.arrivalTime')}
													class="h-7 text-[11px]"
												/>
												<Input
													bind:value={st.plannedDeparture}
													placeholder={t('admin.departureTime')}
													class="h-7 text-[11px]"
												/>
											</div>
										{/each}
									</div>
								</div>
							{/if}

							<div class="flex gap-2">
								<Button
									type="button"
									variant="outline"
									size="sm"
									class="flex-1"
									onclick={() => (editingTrip = false)}
								>
									{t('app.cancel')}
								</Button>
								<Button type="submit" size="sm" class="flex-1">{t('admin.saveTrip')}</Button>
							</div>
						</form>
					</Card.Content>
				</Card.Root>
			{:else}
				<Button type="button" size="sm" class="w-full" onclick={startNewTrip}>
					<PlusIcon class="size-4" />
					<span>{t('admin.createButton')}</span>
				</Button>
				<div class="grid gap-2">
					{#each transportStore.dataset.trips as trip (trip.id)}
						{@const route =
							trip.routeType === 'urban'
								? urbanMap.get(trip.routeId)
								: intercityMap.get(trip.routeId)}
						{@const bus = busMap.get(trip.busId)}
						{@const driver = driverMap.get(trip.driverId)}
						<Card.Root class="py-2.5">
							<Card.Content class="flex items-center justify-between gap-2 px-3 py-0">
								<div class="min-w-0">
									<div class="flex items-center gap-1.5">
										<p class="truncate text-xs font-semibold">
											{pickLocalized(route) || trip.routeId}
										</p>
										<Badge variant="outline" class="text-[10px]">{trip.status}</Badge>
									</div>
									<p class="truncate text-[11px] text-muted-foreground tabular-nums">
										{trip.departureTime} · {bus?.label} ·
										{preferences.language === 'ar' ? driver?.displayNameAr : driver?.displayNameEn}
									</p>
								</div>
								<div class="flex shrink-0 gap-1">
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => startEditTrip(trip)}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('trip', trip.id)}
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
