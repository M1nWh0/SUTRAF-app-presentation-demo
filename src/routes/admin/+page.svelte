<script>
	import { resolve } from '$app/paths';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import AlertTriangleIcon from '@lucide/svelte/icons/alert-triangle';
	import RotateCcwIcon from '@lucide/svelte/icons/rotate-ccw';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import ConfirmDialog from '#lib/components/shell/ConfirmDialog.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { validateTransportDataset } from '#lib/domain/validation.js';
	import { t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	let resetConfirmOpen = $state(false);
	let resetDone = $state(false);

	let ds = $derived(transportStore.dataset);
	let runningTripsCount = $derived(ds.trips.filter((tr) => tr.status === 'Running').length);
	let validation = $derived(validateTransportDataset(ds));

	let stats = $derived([
		{ label: t('admin.urbanLinesCount'), value: ds.urbanLines.length },
		{ label: t('admin.intercityRoutesCount'), value: ds.intercityRoutes.length },
		{ label: t('admin.stopsCount'), value: ds.stops.length },
		{ label: t('admin.busesCount'), value: ds.buses.length },
		{ label: t('admin.driversCount'), value: ds.drivers.length },
		{ label: t('admin.runningTripsCount'), value: runningTripsCount }
	]);

	function handleResetSeed() {
		transportStore.resetToSeed();
		resetDone = true;
	}
</script>

<div class="space-y-4">
	<div class="space-y-1">
		<div class="flex items-center justify-between gap-2">
			<h1 class="text-lg font-bold tracking-tight">{t('admin.overviewTitle')}</h1>
			<Badge variant="outline" class="text-[10px]">{t('app.sampleDemo')}</Badge>
		</div>
		<p class="text-xs leading-relaxed text-muted-foreground">{t('admin.overviewSubtitle')}</p>
	</div>

	<div class="grid grid-cols-2 gap-2.5">
		{#each stats as stat (stat.label)}
			<Card.Root class="py-3">
				<Card.Content class="px-3.5 py-0">
					<p class="text-[11px] text-muted-foreground">{stat.label}</p>
					<p class="text-2xl font-bold tabular-nums">{stat.value}</p>
				</Card.Content>
			</Card.Root>
		{/each}
	</div>

	<Card.Root class="py-3">
		<Card.Content class="flex items-start gap-2.5 px-3.5 py-0 text-xs">
			{#if validation.valid}
				<CheckCircle2Icon class="mt-0.5 size-4 shrink-0 text-primary" />
				<span class="font-medium">{t('admin.integrityOk')}</span>
			{:else}
				<AlertTriangleIcon class="mt-0.5 size-4 shrink-0 text-destructive" />
				<div class="space-y-1">
					<p class="font-medium">{t('admin.integrityError')}</p>
					<p class="text-[11px] text-muted-foreground">{validation.errors[0]}</p>
				</div>
			{/if}
		</Card.Content>
	</Card.Root>

	<div class="grid gap-2">
		<a
			href={resolve('/admin/routes')}
			class="flex items-center justify-between rounded-xl border bg-card p-3 text-xs font-semibold transition-colors hover:border-primary/50"
		>
			<span>{t('admin.routesTitle')}</span>
			<ChevronRightIcon class="size-4 text-muted-foreground rtl:rotate-180" />
		</a>
		<a
			href={resolve('/admin/fleet')}
			class="flex items-center justify-between rounded-xl border bg-card p-3 text-xs font-semibold transition-colors hover:border-primary/50"
		>
			<span>{t('admin.fleetTitle')}</span>
			<ChevronRightIcon class="size-4 text-muted-foreground rtl:rotate-180" />
		</a>
		<a
			href={resolve('/admin/monitor')}
			class="flex items-center justify-between rounded-xl border bg-card p-3 text-xs font-semibold transition-colors hover:border-primary/50"
		>
			<span>{t('admin.monitorTitle')}</span>
			<ChevronRightIcon class="size-4 text-muted-foreground rtl:rotate-180" />
		</a>
	</div>

	<Card.Root>
		<Card.Header class="pb-2">
			<Card.Title class="text-sm">{t('admin.resetSeedTitle')}</Card.Title>
			<Card.Description class="text-xs leading-relaxed">
				{t('admin.resetSeedDesc')}
			</Card.Description>
		</Card.Header>
		<Card.Content class="space-y-2">
			<Button
				type="button"
				variant="outline"
				size="sm"
				class="w-full"
				onclick={() => {
					resetDone = false;
					resetConfirmOpen = true;
				}}
			>
				<RotateCcwIcon class="size-3.5" />
				<span>{t('admin.resetSeedButton')}</span>
			</Button>
			{#if resetDone}
				<p class="text-center text-[11px] font-medium text-primary">{t('admin.savedNotice')}</p>
			{/if}
		</Card.Content>
	</Card.Root>
</div>

<ConfirmDialog
	bind:open={resetConfirmOpen}
	title={t('admin.resetConfirmTitle')}
	description={t('admin.resetConfirmDesc')}
	confirmLabel={t('admin.resetSeedButton')}
	onconfirm={handleResetSeed}
/>
