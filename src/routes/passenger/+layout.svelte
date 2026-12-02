<script>
	import HomeIcon from '@lucide/svelte/icons/home';
	import BusIcon from '@lucide/svelte/icons/bus';
	import RouteIcon from '@lucide/svelte/icons/route';
	import UserIcon from '@lucide/svelte/icons/user';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import AppFooter from '#lib/components/shell/AppFooter.svelte';
	import AppHeader from '#lib/components/shell/AppHeader.svelte';
	import BottomNav from '#lib/components/shell/BottomNav.svelte';
	import AreaSelectorSheet from '#lib/components/passenger/AreaSelectorSheet.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { preferences, pickLocalized, t } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	/** @type {{ children: import('svelte').Snippet }} */
	let { children } = $props();

	let areaDialogOpen = $state(false);

	let selectedCity = $derived(
		transportStore.dataset.cities.find((c) => c.id === preferences.selectedCityId) ??
			transportStore.dataset.cities[0]
	);

	let navItems = $derived([
		{
			href: /** @type {const} */ ('/passenger'),
			label: t('nav.passenger.home'),
			icon: HomeIcon,
			exact: true
		},
		{
			href: /** @type {const} */ ('/passenger/urban'),
			label: t('nav.passenger.urban'),
			icon: BusIcon
		},
		{
			href: /** @type {const} */ ('/passenger/intercity'),
			label: t('nav.passenger.intercity'),
			icon: RouteIcon
		},
		{
			href: /** @type {const} */ ('/passenger/profile'),
			label: t('nav.passenger.profile'),
			icon: UserIcon
		}
	]);
</script>

<AppHeader
	roleBadge={t('roles.passenger.badge')}
	roleTone="passenger"
	homeHref="/passenger"
	showRoleSwitch
>
	{#snippet extra()}
		<Button
			variant="outline"
			size="xs"
			class="gap-1 px-2 text-[11px] min-[380px]:max-w-[130px]"
			onclick={() => (areaDialogOpen = true)}
			aria-label={`${t('area.changeArea')}: ${pickLocalized(selectedCity)}`}
			title={`${t('area.changeArea')}: ${pickLocalized(selectedCity)}`}
		>
			<MapPinIcon class="size-3.5 shrink-0 text-primary" />
			<span class="hidden truncate min-[380px]:inline">{pickLocalized(selectedCity)}</span>
		</Button>
	{/snippet}
</AppHeader>

<main class="flex flex-1 flex-col gap-4 p-4 pb-6">
	{@render children()}
	<AppFooter />
</main>

<BottomNav items={navItems} />

<AreaSelectorSheet bind:open={areaDialogOpen} />
