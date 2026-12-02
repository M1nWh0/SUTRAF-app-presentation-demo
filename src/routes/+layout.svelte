<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import './layout.css';
	import { ModeWatcher } from 'mode-watcher';
	import favicon from '#lib/assets/favicon.svg';
	import AppFooter from '#lib/components/shell/AppFooter.svelte';
	import MobileFrame from '#lib/components/shell/MobileFrame.svelte';
	import { preferences } from '#lib/stores/preferences.svelte.js';
	import { transportStore } from '#lib/stores/transport.svelte.js';

	/** @type {{ children: import('svelte').Snippet }} */
	let { children } = $props();

	onMount(() => {
		preferences.init();
		transportStore.initBrowserSync();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>SUTRAF</title>
</svelte:head>

<ModeWatcher />

<MobileFrame>
	{@render children()}
	{#if page.url.pathname === '/'}
		<AppFooter class="px-4 pb-3" />
	{/if}
</MobileFrame>
