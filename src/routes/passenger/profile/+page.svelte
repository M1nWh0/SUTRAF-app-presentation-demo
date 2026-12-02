<script>
	import { mode, setMode } from 'mode-watcher';
	import UserIcon from '@lucide/svelte/icons/user';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import QrCodeIcon from '@lucide/svelte/icons/qr-code';
	import AreaSelectorSheet from '#lib/components/passenger/AreaSelectorSheet.svelte';
	import QrScannerDialog from '#lib/components/passenger/QrScannerDialog.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	let areaOpen = $state(false);
	let qrOpen = $state(false);

	let selectedWilaya = $derived(
		transportStore.dataset.wilayas.find((w) => w.id === preferences.selectedWilayaId) ??
			transportStore.dataset.wilayas[0]
	);

	let selectedCity = $derived(
		transportStore.dataset.cities.find((c) => c.id === preferences.selectedCityId) ??
			transportStore.dataset.cities[0]
	);

	let locationStatusText = $derived.by(() => {
		if (preferences.locationStatus === 'granted') return t('area.statusGranted');
		if (preferences.locationStatus === 'denied') return t('area.statusDenied');
		if (preferences.locationStatus === 'unavailable') return t('area.statusUnavailable');
		return t('area.statusPrompt');
	});
</script>

<div class="space-y-4">
	<h1 class="text-lg font-bold tracking-tight">{t('profile.title')}</h1>

	<Card.Root class="py-0">
		<Card.Content class="min-w-0 flex-row items-center gap-3 py-4">
			<div
				class="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary"
			>
				<UserIcon class="size-5" />
			</div>
			<div class="min-w-0 flex-1">
				<p class="truncate text-sm font-semibold">{t('profile.demoUserTitle')}</p>
				<p class="text-xs leading-snug text-muted-foreground">{t('profile.demoUserSubtitle')}</p>
			</div>
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header class="pb-3">
			<Card.Title class="text-sm">{t('settings.appearance')}</Card.Title>
		</Card.Header>
		<Card.Content class="space-y-3">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="text-xs font-medium">{t('settings.theme')}</span>
				<div class="flex flex-wrap gap-1.5">
					<Button
						size="xs"
						variant={mode.current === 'light' ? 'default' : 'outline'}
						onclick={() => setMode('light')}
					>
						{t('settings.light')}
					</Button>
					<Button
						size="xs"
						variant={mode.current === 'dark' ? 'default' : 'outline'}
						onclick={() => setMode('dark')}
					>
						{t('settings.dark')}
					</Button>
				</div>
			</div>

			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="text-xs font-medium">{t('settings.language')}</span>
				<div class="flex flex-wrap gap-1.5">
					<Button
						size="xs"
						variant={preferences.language === 'en' ? 'default' : 'outline'}
						onclick={() => preferences.setLanguage('en')}
					>
						{t('settings.english')}
					</Button>
					<Button
						size="xs"
						variant={preferences.language === 'ar' ? 'default' : 'outline'}
						onclick={() => preferences.setLanguage('ar')}
					>
						{t('settings.arabic')}
					</Button>
				</div>
			</div>
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header class="pb-3">
			<div class="flex items-center justify-between gap-2">
				<Card.Title class="text-sm">{t('profile.areaSection')}</Card.Title>
				<Badge variant="outline" class="text-[10px]">{locationStatusText}</Badge>
			</div>
		</Card.Header>
		<Card.Content class="min-w-0 flex-row flex-wrap items-center justify-between gap-3">
			<div class="flex min-w-0 flex-1 items-center gap-2">
				<MapPinIcon class="size-4 shrink-0 text-primary" />
				<div class="min-w-0">
					<p class="truncate text-xs font-semibold">{pickLocalized(selectedCity)}</p>
					<p class="truncate text-[11px] text-muted-foreground">
						{t('app.wilayaPrefix')}
						{selectedWilaya?.code} · {pickLocalized(selectedWilaya)}
					</p>
				</div>
			</div>
			<Button
				type="button"
				size="xs"
				variant="outline"
				class="shrink-0"
				onclick={() => (areaOpen = true)}
			>
				{t('area.changeArea')}
			</Button>
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header class="pb-3">
			<Card.Title class="text-sm">{t('profile.urbanCardSection')}</Card.Title>
			<Card.Description class="text-xs leading-relaxed">
				{t('profile.scanCardHint')}
			</Card.Description>
		</Card.Header>
		<Card.Content>
			<Button type="button" variant="outline" class="w-full" onclick={() => (qrOpen = true)}>
				<QrCodeIcon class="size-4" />
				<span>{t('profile.scanCardButton')}</span>
			</Button>
		</Card.Content>
	</Card.Root>
</div>

<AreaSelectorSheet bind:open={areaOpen} />
<QrScannerDialog bind:open={qrOpen} />
