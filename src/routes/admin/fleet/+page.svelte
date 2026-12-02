<script>
	import PlusIcon from '@lucide/svelte/icons/plus';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import AdminPageHeader from '#lib/components/shell/AdminPageHeader.svelte';
	import ConfirmDialog from '#lib/components/shell/ConfirmDialog.svelte';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import {
		DEFAULT_INTERCITY_SPEED_KMH,
		DEFAULT_URBAN_SPEED_KMH,
		MAX_SIMULATION_SPEED_KMH,
		MIN_SIMULATION_SPEED_KMH
	} from '#lib/domain/simulation.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	const selectClass =
		'flex h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-xs shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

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
	let tripSpeedKmh = $state(String(DEFAULT_URBAN_SPEED_KMH));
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
		tripSpeedKmh = String(DEFAULT_URBAN_SPEED_KMH);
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
		tripSpeedKmh = String(trip.speedKmh ?? DEFAULT_URBAN_SPEED_KMH);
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
				speedKmh: Number(tripSpeedKmh) || undefined,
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
	<AdminPageHeader title={t('admin.fleetTitle')} subtitle={t('admin.overviewSubtitle')} />

	{#if formError}
		<p
			role="alert"
			class="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium break-words text-destructive"
		>
			{formError}
		</p>
	{/if}
	{#if formSuccess}
		<p
			role="status"
			class="rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs font-medium break-words text-primary"
		>
			{formSuccess}
		</p>
	{/if}

	<Tabs.Root bind:value={activeTab}>
		<Tabs.List class="grid w-full grid-cols-3">
			<Tabs.Trigger value="buses" class="min-w-0 px-1.5 text-[11px] sm:text-xs">
				<span class="truncate">{t('admin.tabBuses')}</span>
			</Tabs.Trigger>
			<Tabs.Trigger value="drivers" class="min-w-0 px-1.5 text-[11px] sm:text-xs">
				<span class="truncate">{t('admin.tabDrivers')}</span>
			</Tabs.Trigger>
			<Tabs.Trigger value="trips" class="min-w-0 px-1.5 text-[11px] sm:text-xs">
				<span class="truncate">{t('admin.tabTrips')}</span>
			</Tabs.Trigger>
		</Tabs.List>

		<!-- BUSES -->
		<Tabs.Content value="buses" class="space-y-3 pt-3">
			{#if editingBus}
				<Card.Root>
					<Card.Content class="py-4">
						<form onsubmit={handleSaveBus} class="space-y-3.5 text-xs">
							<div class="space-y-1">
								<Label for="bus-label" class="text-[11px]">{t('admin.busLabel')}</Label>
								<Input
									id="bus-label"
									bind:value={busLabel}
									placeholder="STF-405 (16)"
									class="h-9 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label for="bus-model" class="text-[11px]">{t('admin.busModel')}</Label>
								<Input
									id="bus-model"
									bind:value={busModel}
									placeholder="Yutong City 12m"
									class="h-9 text-xs"
									required
								/>
							</div>
							<div class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
								<div class="min-w-0 space-y-1">
									<Label for="bus-capacity" class="text-[11px]">{t('admin.busCapacity')}</Label>
									<Input
										id="bus-capacity"
										type="number"
										min="1"
										bind:value={busCapacity}
										class="h-9 text-xs"
										required
									/>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="bus-status" class="text-[11px]">{t('admin.statusLabel')}</Label>
									<select id="bus-status" bind:value={busStatus} class={selectClass}>
										<option value="active">active</option>
										<option value="idle">idle</option>
										<option value="maintenance">maintenance</option>
									</select>
								</div>
							</div>
							<div class="space-y-1">
								<Label for="bus-notes" class="text-[11px]">{t('admin.busNotes')}</Label>
								<Input id="bus-notes" bind:value={busNotes} class="h-9 text-xs" />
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
				<div class="grid grid-cols-1 gap-2.5">
					{#each transportStore.dataset.buses as bus (bus.id)}
						<Card.Root class="min-w-0 py-3">
							<Card.Content class="min-w-0 flex-row items-start justify-between gap-2 px-3.5 py-0">
								<div class="min-w-0 flex-1 space-y-1">
									<div class="flex flex-wrap items-center gap-1.5">
										<p class="text-xs font-semibold break-words">{bus.label}</p>
										<Badge variant="outline" class="shrink-0 text-[10px]">{bus.status}</Badge>
									</div>
									<p class="text-[11px] break-words text-muted-foreground tabular-nums">
										{bus.model} · {bus.capacity} seats
									</p>
								</div>
								<div class="flex shrink-0 gap-1">
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => startEditBus(bus)}
										aria-label={t('admin.editButton')}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('bus', bus.id)}
										aria-label={t('admin.deleteButton')}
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
						<form onsubmit={handleSaveDriver} class="space-y-3.5 text-xs">
							<div class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-3">
								<div class="min-w-0 space-y-1 min-[360px]:col-span-2">
									<Label for="driver-name-en" class="text-[11px]">{t('admin.driverNameEn')}</Label>
									<Input
										id="driver-name-en"
										bind:value={driverNameEn}
										placeholder="Amine Ziani (Demo)"
										class="h-9 text-xs"
										required
									/>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="driver-avatar" class="text-[11px]">{t('admin.driverAvatar')}</Label>
									<Input
										id="driver-avatar"
										bind:value={driverAvatar}
										maxlength={2}
										class="h-9 text-xs"
									/>
								</div>
							</div>
							<div class="space-y-1">
								<Label for="driver-name-ar" class="text-[11px]">{t('admin.driverNameAr')}</Label>
								<Input
									id="driver-name-ar"
									bind:value={driverNameAr}
									placeholder="أمين زياني (تجريبي)"
									class="h-9 text-xs"
								/>
							</div>
							<div class="space-y-1">
								<Label for="driver-contact" class="text-[11px]">{t('admin.driverContact')}</Label>
								<Input
									id="driver-contact"
									bind:value={driverContact}
									class="h-9 text-xs"
									required
								/>
							</div>
							<div class="space-y-1">
								<Label for="driver-license" class="text-[11px]">{t('admin.driverLicense')}</Label>
								<Input id="driver-license" bind:value={driverLicense} class="h-9 text-xs" />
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
				<div class="grid grid-cols-1 gap-2.5">
					{#each transportStore.dataset.drivers as drv (drv.id)}
						<Card.Root class="min-w-0 py-3">
							<Card.Content class="min-w-0 flex-row items-start justify-between gap-2 px-3.5 py-0">
								<div class="flex min-w-0 flex-1 items-center gap-2.5">
									<span
										class="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[11px] font-bold text-primary"
									>
										{drv.avatar}
									</span>
									<div class="min-w-0 flex-1 space-y-0.5">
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
										aria-label={t('admin.editButton')}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('driver', drv.id)}
										aria-label={t('admin.deleteButton')}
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
						<form onsubmit={handleSaveTrip} class="space-y-3.5 text-xs">
							<div class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
								<div class="min-w-0 space-y-1">
									<Label for="trip-route-type" class="text-[11px]">
										{t('admin.tripRouteType')}
									</Label>
									<select
										id="trip-route-type"
										bind:value={tripRouteType}
										onchange={() => {
											const list =
												tripRouteType === 'urban'
													? transportStore.dataset.urbanLines
													: transportStore.dataset.intercityRoutes;
											tripRouteId = list[0]?.id ?? '';
											if (!tripId) {
												tripSpeedKmh = String(
													tripRouteType === 'intercity'
														? DEFAULT_INTERCITY_SPEED_KMH
														: DEFAULT_URBAN_SPEED_KMH
												);
											}
											syncStopTimesFromRoute(tripRouteType, tripRouteId);
										}}
										class={selectClass}
									>
										<option value="urban">urban</option>
										<option value="intercity">intercity</option>
									</select>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="trip-status" class="text-[11px]">{t('admin.statusLabel')}</Label>
									<select id="trip-status" bind:value={tripStatus} class={selectClass}>
										<option value="Scheduled">Scheduled</option>
										<option value="Running">Running</option>
										<option value="Paused">Paused</option>
										<option value="Completed">Completed</option>
										<option value="Inactive">Inactive</option>
									</select>
								</div>
							</div>

							<div class="space-y-1">
								<Label for="trip-route" class="text-[11px]">{t('admin.tripRoute')}</Label>
								<select
									id="trip-route"
									bind:value={tripRouteId}
									onchange={() => syncStopTimesFromRoute(tripRouteType, tripRouteId)}
									class={selectClass}
								>
									{#each availableRoutes as route (route.id)}
										<option value={route.id}>{pickLocalized(route)}</option>
									{/each}
								</select>
							</div>

							<div class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
								<div class="min-w-0 space-y-1">
									<Label for="trip-bus" class="text-[11px]">{t('admin.tripBus')}</Label>
									<select id="trip-bus" bind:value={tripBusId} class={selectClass}>
										{#each transportStore.dataset.buses as bus (bus.id)}
											<option value={bus.id}>{bus.label}</option>
										{/each}
									</select>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="trip-driver" class="text-[11px]">{t('admin.tripDriver')}</Label>
									<select id="trip-driver" bind:value={tripDriverId} class={selectClass}>
										{#each transportStore.dataset.drivers as drv (drv.id)}
											<option value={drv.id}>
												{preferences.language === 'ar' ? drv.displayNameAr : drv.displayNameEn}
											</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="grid grid-cols-2 gap-2.5">
								<div class="min-w-0 space-y-1">
									<Label for="trip-departure" class="text-[11px]">{t('admin.tripDeparture')}</Label>
									<Input id="trip-departure" bind:value={tripDeparture} class="h-9 text-xs" />
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="trip-seats" class="text-[11px]">{t('admin.tripSeats')}</Label>
									<Input
										id="trip-seats"
										type="number"
										min="0"
										bind:value={tripSeats}
										class="h-9 text-xs"
									/>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="trip-speed" class="text-[11px]">{t('admin.speedKmh')}</Label>
									<Input
										id="trip-speed"
										type="number"
										min={MIN_SIMULATION_SPEED_KMH}
										max={MAX_SIMULATION_SPEED_KMH}
										bind:value={tripSpeedKmh}
										class="h-9 text-xs"
									/>
								</div>
								<div class="min-w-0 space-y-1">
									<Label for="trip-operator" class="text-[11px]">{t('admin.tripOperator')}</Label>
									<Input id="trip-operator" bind:value={tripOperator} class="h-9 text-xs" />
								</div>
							</div>

							{#if tripStopTimes.length > 0}
								<div class="space-y-2 rounded-xl border p-3">
									<p class="font-semibold">{t('admin.stopTimesTitle')}</p>
									<div class="space-y-2">
										{#each tripStopTimes as st, i (st.stopId)}
											{@const stopLabel = pickLocalized(stopMap.get(st.stopId)) || st.stopId}
											<div
												class="grid grid-cols-1 items-center gap-1.5 border-b pb-2 last:border-b-0 last:pb-0 min-[380px]:grid-cols-[minmax(0,1fr)_80px_80px]"
											>
												<span class="min-w-0 truncate text-[11px] font-medium">
													{i + 1}. {stopLabel}
												</span>
												<div class="grid grid-cols-2 gap-1.5 min-[380px]:contents">
													<Input
														bind:value={st.plannedArrival}
														placeholder={t('admin.arrivalTime')}
														aria-label={`${t('admin.arrivalTime')} — ${stopLabel}`}
														class="h-8 text-[11px]"
													/>
													<Input
														bind:value={st.plannedDeparture}
														placeholder={t('admin.departureTime')}
														aria-label={`${t('admin.departureTime')} — ${stopLabel}`}
														class="h-8 text-[11px]"
													/>
												</div>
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
				<div class="grid grid-cols-1 gap-2.5">
					{#each transportStore.dataset.trips as trip (trip.id)}
						{@const route =
							trip.routeType === 'urban'
								? urbanMap.get(trip.routeId)
								: intercityMap.get(trip.routeId)}
						{@const bus = busMap.get(trip.busId)}
						{@const driver = driverMap.get(trip.driverId)}
						<Card.Root class="min-w-0 py-3">
							<Card.Content class="min-w-0 flex-row items-start justify-between gap-2 px-3.5 py-0">
								<div class="min-w-0 flex-1 space-y-1">
									<div class="flex flex-wrap items-center gap-1.5">
										<p class="text-xs font-semibold break-words">
											{pickLocalized(route) || trip.routeId}
										</p>
										<Badge variant="outline" class="shrink-0 text-[10px]">{trip.status}</Badge>
									</div>
									<p class="text-[11px] break-words text-muted-foreground tabular-nums">
										{trip.departureTime} · {bus?.label} · {trip.speedKmh} km/h ·
										{preferences.language === 'ar' ? driver?.displayNameAr : driver?.displayNameEn}
									</p>
								</div>
								<div class="flex shrink-0 gap-1">
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => startEditTrip(trip)}
										aria-label={t('admin.editButton')}
									>
										<PencilIcon class="size-3.5" />
									</Button>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										onclick={() => requestDelete('trip', trip.id)}
										aria-label={t('admin.deleteButton')}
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
