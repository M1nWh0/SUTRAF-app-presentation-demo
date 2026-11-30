<script>
	import HomeIcon from '@lucide/svelte/icons/home';
	import BusIcon from '@lucide/svelte/icons/bus';
	import RouteIcon from '@lucide/svelte/icons/route';
	import UserIcon from '@lucide/svelte/icons/user';
	import AppHeader from '#lib/components/shell/AppHeader.svelte';
	import BottomNav from '#lib/components/shell/BottomNav.svelte';
	import { t } from '#lib/stores/preferences.svelte.js';

	/** @type {{ children: import('svelte').Snippet }} */
	let { children } = $props();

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
/>

<main class="flex flex-1 flex-col gap-4 p-4">
	{@render children()}
</main>

<BottomNav items={navItems} />
