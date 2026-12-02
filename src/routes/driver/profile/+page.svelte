<script>
	import { mode, setMode } from 'mode-watcher';
	import BusIcon from '@lucide/svelte/icons/bus';
	import PhoneIcon from '@lucide/svelte/icons/phone';
	import IdCardIcon from '@lucide/svelte/icons/id-card';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { getDemoAccountByRole } from '#lib/config/demo-accounts.js';
	import { preferences, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	const demoDriverId = getDemoAccountByRole('driver')?.driverId ?? 'drv-1';

	let driver = $derived(
		transportStore.dataset.drivers.find((d) => d.id === demoDriverId) ??
			transportStore.dataset.drivers[0] ??
			null
	);

	let assignedTrips = $derived(
		driver ? transportStore.dataset.trips.filter((tr) => tr.driverId === driver.id) : []
	);

	let busMap = $derived(new Map(transportStore.dataset.buses.map((b) => [b.id, b])));
</script>

<div class="space-y-4">
	<h1 class="text-lg font-bold tracking-tight">{t('driver.profileTitle')}</h1>

	{#if driver}
		<Card.Root class="py-0">
			<Card.Content class="min-w-0 flex-row items-center gap-3 py-4">
				<div
					class="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
				>
					{driver.avatar}
				</div>
				<div class="min-w-0 flex-1 space-y-0.5">
					<p class="truncate text-sm font-semibold">
						{preferences.language === 'ar' ? driver.displayNameAr : driver.displayNameEn}
					</p>
					<Badge variant="secondary" class="text-[10px]">{t('roles.driver.badge')}</Badge>
				</div>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Content class="space-y-3 py-4 text-xs">
				<div class="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
					<span class="inline-flex items-center gap-1.5 text-muted-foreground">
						<PhoneIcon class="size-3.5 shrink-0" />
						{t('driver.contactLabel')}
					</span>
					<span class="min-w-0 text-end font-medium break-words">{driver.contactLabel}</span>
				</div>
				<div class="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
					<span class="inline-flex items-center gap-1.5 text-muted-foreground">
						<IdCardIcon class="size-3.5 shrink-0" />
						{t('driver.licenseLabel')}
					</span>
					<span class="min-w-0 text-end font-medium break-words">{driver.licenseCategory}</span>
				</div>
				<div class="flex flex-wrap items-center justify-between gap-2">
					<span class="inline-flex items-center gap-1.5 text-muted-foreground">
						<BusIcon class="size-3.5 shrink-0" />
						{t('driver.assignedCount')}
					</span>
					<span class="font-semibold tabular-nums">{assignedTrips.length}</span>
				</div>
			</Card.Content>
		</Card.Root>

		{#if assignedTrips.length > 0}
			<Card.Root>
				<Card.Header class="pb-2">
					<Card.Title class="text-sm">{t('driver.assignedVehicle')}</Card.Title>
				</Card.Header>
				<Card.Content class="space-y-2 text-xs">
					{#each assignedTrips as tr (tr.id)}
						{@const bus = busMap.get(tr.busId)}
						<div
							class="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 p-2.5"
						>
							<div>
								<p class="font-semibold">{bus?.label ?? tr.busId}</p>
								<p class="text-[11px] text-muted-foreground">{bus?.model}</p>
							</div>
							<Badge variant="outline" class="text-[10px]">{tr.status}</Badge>
						</div>
					{/each}
				</Card.Content>
			</Card.Root>
		{/if}
	{/if}

	<Card.Root>
		<Card.Header class="pb-3">
			<Card.Title class="text-sm">{t('settings.appearance')}</Card.Title>
		</Card.Header>
		<Card.Content class="space-y-3">
			<div class="flex items-center justify-between gap-2">
				<span class="text-xs font-medium">{t('settings.theme')}</span>
				<div class="flex gap-1.5">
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

			<div class="flex items-center justify-between gap-2">
				<span class="text-xs font-medium">{t('settings.language')}</span>
				<div class="flex gap-1.5">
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
</div>
