<script>
	import SearchIcon from '@lucide/svelte/icons/search';
	import CheckIcon from '@lucide/svelte/icons/check';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	/**
	 * @type {{
	 *   open?: boolean,
	 *   title: string,
	 *   selectedCityId?: string,
	 *   disabledCityId?: string,
	 *   onselect: (cityId: string) => void
	 * }}
	 */
	let {
		open = $bindable(false),
		title,
		selectedCityId = '',
		disabledCityId = '',
		onselect
	} = $props();

	let query = $state('');

	$effect(() => {
		if (open) {
			query = '';
		}
	});

	let wilayaMap = $derived(new Map(transportStore.dataset.wilayas.map((w) => [w.id, w])));

	let filteredCities = $derived.by(() => {
		const q = query.trim().toLowerCase();
		return transportStore.dataset.cities.filter((city) => {
			if (!q) return true;
			const wilaya = wilayaMap.get(city.wilayaId);
			return (
				city.nameEn.toLowerCase().includes(q) ||
				city.nameAr.includes(q) ||
				(wilaya?.nameEn.toLowerCase().includes(q) ?? false) ||
				(wilaya?.nameAr.includes(q) ?? false) ||
				(wilaya?.code.includes(q) ?? false)
			);
		});
	});
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="max-h-[84dvh] max-w-[min(calc(100vw-2rem),390px)] overflow-y-auto p-4">
		<Dialog.Header class="text-start">
			<Dialog.Title class="flex items-center gap-2 text-base">
				<MapPinIcon class="size-4 shrink-0 text-primary" />
				<span>{title}</span>
			</Dialog.Title>
		</Dialog.Header>

		<div class="space-y-3">
			<div class="relative">
				<SearchIcon
					class="pointer-events-none absolute start-2.5 top-2.5 size-3.5 text-muted-foreground"
				/>
				<Input
					bind:value={query}
					placeholder={t('intercity.searchCityPlaceholder')}
					aria-label={t('intercity.searchCityPlaceholder')}
					class="h-9 ps-8 text-xs"
				/>
			</div>

			<div class="grid max-h-72 gap-1.5 overflow-y-auto pe-1">
				{#each filteredCities as city (city.id)}
					{@const wilaya = wilayaMap.get(city.wilayaId)}
					{@const isSelected = city.id === selectedCityId}
					{@const isDisabled = city.id === disabledCityId}
					<button
						type="button"
						disabled={isDisabled}
						onclick={() => {
							onselect(city.id);
							open = false;
						}}
						class={[
							'flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-start text-xs transition-colors',
							isSelected
								? 'border-primary bg-primary/10 font-semibold'
								: isDisabled
									? 'cursor-not-allowed opacity-45'
									: 'bg-card hover:bg-muted/60'
						]}
					>
						<div class="min-w-0">
							<p class="truncate font-medium">{pickLocalized(city)}</p>
							<p class="truncate text-[11px] text-muted-foreground">
								{t('app.wilayaPrefix')}
								{wilaya?.code} · {pickLocalized(wilaya)}
							</p>
						</div>
						{#if isSelected}
							<CheckIcon class="size-4 shrink-0 text-primary" />
						{/if}
					</button>
				{/each}
			</div>
		</div>
	</Dialog.Content>
</Dialog.Root>
