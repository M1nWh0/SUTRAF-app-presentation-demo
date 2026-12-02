<script>
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import LocateFixedIcon from '@lucide/svelte/icons/locate-fixed';
	import SearchIcon from '@lucide/svelte/icons/search';
	import CheckIcon from '@lucide/svelte/icons/check';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';
	import { transportService } from '#lib/services/transport-service.js';

	/** @type {{ open?: boolean }} */
	let { open = $bindable(false) } = $props();

	let wilayaQuery = $state('');
	let cityQuery = $state('');
	let draftWilayaId = $state(preferences.selectedWilayaId);
	let draftCityId = $state(preferences.selectedCityId);
	let detecting = $state(false);
	let locationNote = $state('');

	$effect(() => {
		if (open) {
			draftWilayaId = preferences.selectedWilayaId;
			draftCityId = preferences.selectedCityId;
			wilayaQuery = '';
			cityQuery = '';
			locationNote = '';
		}
	});

	let filteredWilayas = $derived.by(() => {
		const q = wilayaQuery.trim().toLowerCase();
		return transportStore.dataset.wilayas.filter((w) => {
			if (!q) return true;
			return (
				w.code.toLowerCase().includes(q) ||
				w.nameEn.toLowerCase().includes(q) ||
				w.nameAr.includes(q)
			);
		});
	});

	let citiesInDraftWilaya = $derived.by(() => {
		const q = cityQuery.trim().toLowerCase();
		return transportStore.dataset.cities
			.filter((c) => c.wilayaId === draftWilayaId)
			.filter((c) => {
				if (!q) return true;
				return c.nameEn.toLowerCase().includes(q) || c.nameAr.includes(q);
			});
	});

	let statusLabel = $derived.by(() => {
		if (preferences.locationStatus === 'granted') return t('area.statusGranted');
		if (preferences.locationStatus === 'denied') return t('area.statusDenied');
		if (preferences.locationStatus === 'unavailable') return t('area.statusUnavailable');
		return t('area.statusPrompt');
	});

	/** @param {string} wilayaId */
	function selectWilaya(wilayaId) {
		draftWilayaId = wilayaId;
		const firstCity = transportStore.dataset.cities.find((c) => c.wilayaId === wilayaId);
		draftCityId = firstCity?.id ?? '';
		cityQuery = '';
	}

	function applySelection() {
		if (!draftWilayaId || !draftCityId) return;
		preferences.setArea(draftWilayaId, draftCityId);
		open = false;
	}

	function detectLocation() {
		if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
			preferences.setLocationStatus('unavailable');
			locationNote = t('area.unavailableNote');
			return;
		}

		detecting = true;
		locationNote = '';
		navigator.geolocation.getCurrentPosition(
			(pos) => {
				detecting = false;
				const match = transportService.findNearestArea([pos.coords.longitude, pos.coords.latitude]);
				preferences.setLocationStatus('granted');
				if (match.wilaya && match.city) {
					draftWilayaId = match.wilaya.id;
					draftCityId = match.city.id;
					preferences.setArea(match.wilaya.id, match.city.id);
					locationNote = `${t('area.matchedNote')}: ${pickLocalized(match.city)} (${pickLocalized(match.wilaya)})`;
				}
			},
			(err) => {
				detecting = false;
				if (err.code === 1) {
					preferences.setLocationStatus('denied');
					locationNote = t('area.deniedNote');
				} else {
					preferences.setLocationStatus('unavailable');
					locationNote = t('area.unavailableNote');
				}
			},
			{ enableHighAccuracy: false, timeout: 7000, maximumAge: 60000 }
		);
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="max-h-[88dvh] max-w-[min(calc(100vw-2rem),390px)] overflow-y-auto p-4">
		<Dialog.Header class="text-start">
			<Dialog.Title class="flex items-center gap-2 text-base">
				<MapPinIcon class="size-4 shrink-0 text-primary" />
				<span>{t('area.modalTitle')}</span>
			</Dialog.Title>
			<Dialog.Description class="text-xs leading-relaxed">
				{t('area.modalDescription')}
			</Dialog.Description>
		</Dialog.Header>

		<div class="space-y-4">
			<div class="space-y-2 rounded-xl border bg-muted/50 p-3">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<span class="text-xs font-semibold">{t('area.whyLocationTitle')}</span>
					<Badge variant="outline" class="text-[10px]">{statusLabel}</Badge>
				</div>
				<p class="text-[11px] leading-relaxed text-muted-foreground">
					{t('area.whyLocationBody')}
				</p>
				<Button
					type="button"
					variant="secondary"
					size="sm"
					class="w-full"
					disabled={detecting}
					onclick={detectLocation}
				>
					<LocateFixedIcon class="size-4" />
					<span>{detecting ? t('area.detecting') : t('area.detectButton')}</span>
				</Button>
				{#if locationNote}
					<p class="text-[11px] leading-relaxed font-medium text-foreground">{locationNote}</p>
				{/if}
			</div>

			<div class="space-y-2">
				<p class="text-xs font-semibold">{t('area.stepWilaya')}</p>
				<div class="relative">
					<SearchIcon
						class="pointer-events-none absolute start-2.5 top-2.5 size-3.5 text-muted-foreground"
					/>
					<Input
						bind:value={wilayaQuery}
						placeholder={t('area.searchWilaya')}
						aria-label={t('area.searchWilaya')}
						class="h-9 ps-8 text-xs"
					/>
				</div>
				<div class="grid max-h-36 grid-cols-1 gap-1.5 overflow-y-auto pe-1">
					{#each filteredWilayas as wilaya (wilaya.id)}
						{@const selected = wilaya.id === draftWilayaId}
						<button
							type="button"
							onclick={() => selectWilaya(wilaya.id)}
							class={[
								'flex items-center justify-between rounded-lg border px-2.5 py-2 text-start text-xs transition-colors',
								selected
									? 'border-primary bg-primary/10 font-semibold text-foreground'
									: 'bg-card hover:bg-muted/60'
							]}
						>
							<span class="truncate">
								<span class="me-1.5 text-muted-foreground tabular-nums">{wilaya.code}</span>
								{pickLocalized(wilaya)}
							</span>
							{#if selected}
								<CheckIcon class="size-3.5 shrink-0 text-primary" />
							{/if}
						</button>
					{/each}
				</div>
			</div>

			<div class="space-y-2">
				<p class="text-xs font-semibold">{t('area.stepCity')}</p>
				<div class="relative">
					<SearchIcon
						class="pointer-events-none absolute start-2.5 top-2.5 size-3.5 text-muted-foreground"
					/>
					<Input
						bind:value={cityQuery}
						placeholder={t('area.searchCity')}
						aria-label={t('area.searchCity')}
						class="h-9 ps-8 text-xs"
					/>
				</div>
				{#if citiesInDraftWilaya.length === 0}
					<p class="text-xs text-muted-foreground">{t('area.noCitiesInWilaya')}</p>
				{:else}
					<div class="grid max-h-36 grid-cols-1 gap-1.5 overflow-y-auto pe-1">
						{#each citiesInDraftWilaya as city (city.id)}
							{@const selected = city.id === draftCityId}
							<button
								type="button"
								onclick={() => (draftCityId = city.id)}
								class={[
									'flex items-center justify-between rounded-lg border px-2.5 py-2 text-start text-xs transition-colors',
									selected
										? 'border-primary bg-primary/10 font-semibold text-foreground'
										: 'bg-card hover:bg-muted/60'
								]}
							>
								<span class="truncate">{pickLocalized(city)}</span>
								{#if selected}
									<CheckIcon class="size-3.5 shrink-0 text-primary" />
								{/if}
							</button>
						{/each}
					</div>
				{/if}
			</div>

			<Button
				type="button"
				class="w-full"
				disabled={!draftWilayaId || !draftCityId}
				onclick={applySelection}
			>
				{t('area.applyArea')}
			</Button>
		</div>
	</Dialog.Content>
</Dialog.Root>
