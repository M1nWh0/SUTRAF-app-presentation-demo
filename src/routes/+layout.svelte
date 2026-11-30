<script>
	import { onMount } from 'svelte';
	import './layout.css';
	import { ModeWatcher } from 'mode-watcher';
	import favicon from '#lib/assets/favicon.svg';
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
</MobileFrame>
