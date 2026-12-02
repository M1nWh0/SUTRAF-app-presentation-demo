<script>
	import NavigationIcon from '@lucide/svelte/icons/navigation';
	import IdCardIcon from '@lucide/svelte/icons/id-card';
	import AppFooter from '#lib/components/shell/AppFooter.svelte';
	import AppHeader from '#lib/components/shell/AppHeader.svelte';
	import BottomNav from '#lib/components/shell/BottomNav.svelte';
	import { t } from '#lib/stores/preferences.svelte.js';

	/** @type {{ children: import('svelte').Snippet }} */
	let { children } = $props();

	let navItems = $derived([
		{
			href: /** @type {const} */ ('/driver'),
			label: t('nav.driver.trip'),
			icon: NavigationIcon,
			exact: true
		},
		{
			href: /** @type {const} */ ('/driver/profile'),
			label: t('nav.driver.profile'),
			icon: IdCardIcon
		}
	]);
</script>

<AppHeader
	roleBadge={t('roles.driver.badge')}
	roleTone="driver"
	homeHref="/driver"
	showRoleSwitch
/>

<main class="flex flex-1 flex-col gap-4 p-4">
	{@render children()}
	<AppFooter />
</main>

<BottomNav items={navItems} />
