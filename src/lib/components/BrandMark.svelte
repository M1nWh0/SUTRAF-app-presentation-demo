<script>
	import { t } from '#lib/stores/preferences.svelte.js';

	/** @type {{ compact?: boolean, showSubtitle?: boolean }} */
	let { compact = false, showSubtitle = false } = $props();
</script>

<div class="inline-flex min-w-0 items-center gap-1.5 select-none min-[360px]:gap-2">
	<span
		class={[
			'inline-flex shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs',
			compact ? 'size-7 min-[360px]:size-8' : 'size-10'
		]}
		aria-hidden="true"
	>
		<svg
			viewBox="0 0 64 64"
			fill="none"
			class={compact ? 'size-4 min-[360px]:size-5' : 'size-6'}
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M42 18.5H27.5C22.8056 18.5 19 22.3056 19 27C19 31.6944 22.8056 35.5 27.5 35.5H36.5C41.1944 35.5 45 39.3056 45 44C45 48.6944 41.1944 52.5 36.5 52.5H21"
				stroke="currentColor"
				stroke-width="7"
				stroke-linecap="round"
			/>
			<circle cx="43.5" cy="18.5" r="4" fill="currentColor" opacity="0.85" />
			<circle cx="20.5" cy="52.5" r="4" fill="currentColor" opacity="0.85" />
		</svg>
	</span>
	<div class="min-w-0">
		<div
			class={[
				'truncate font-bold tracking-tight text-foreground',
				compact ? 'text-sm leading-none min-[360px]:text-base' : 'text-lg leading-tight'
			]}
		>
			{t('app.name')}
		</div>
		{#if showSubtitle}
			<p class="truncate text-xs text-muted-foreground">{t('app.subtitle')}</p>
		{/if}
	</div>
</div>
