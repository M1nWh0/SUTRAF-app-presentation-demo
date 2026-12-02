<script>
	import LayoutGridIcon from '@lucide/svelte/icons/layout-grid';
	import MapPinPlusIcon from '@lucide/svelte/icons/map-pin-plus';
	import TruckIcon from '@lucide/svelte/icons/truck';
	import ActivityIcon from '@lucide/svelte/icons/activity';
	import AppFooter from '#lib/components/shell/AppFooter.svelte';
	import AppHeader from '#lib/components/shell/AppHeader.svelte';
	import BottomNav from '#lib/components/shell/BottomNav.svelte';
	import { t } from '#lib/stores/preferences.svelte.js';

	/** @type {{ children: import('svelte').Snippet }} */
	let { children } = $props();

	let navItems = $derived([
		{
			href: /** @type {const} */ ('/admin'),
			label: t('nav.admin.overview'),
			icon: LayoutGridIcon,
			exact: true
		},
		{
			href: /** @type {const} */ ('/admin/routes'),
			label: t('nav.admin.routes'),
			icon: MapPinPlusIcon
		},
		{
			href: /** @type {const} */ ('/admin/fleet'),
			label: t('nav.admin.fleet'),
			icon: TruckIcon
		},
		{
			href: /** @type {const} */ ('/admin/monitor'),
			label: t('nav.admin.monitor'),
			icon: ActivityIcon
		}
	]);
</script>

<AppHeader roleBadge={t('roles.admin.badge')} roleTone="admin" homeHref="/admin" showRoleSwitch />

<main class="flex flex-1 flex-col gap-4 p-4">
	{@render children()}
	<AppFooter />
</main>

<BottomNav items={navItems} />
