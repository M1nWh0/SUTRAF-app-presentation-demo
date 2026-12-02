<script>
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { t } from '#lib/stores/preferences.svelte.js';

	/**
	 * Standardized page header shared across Admin workspace screens.
	 * @type {{
	 *   title: string,
	 *   subtitle: string,
	 *   badgeLabel?: string,
	 *   badgeVariant?: 'default' | 'secondary' | 'outline'
	 * }}
	 */
	let { title, subtitle, badgeLabel = t('app.sampleDemo'), badgeVariant = 'outline' } = $props();
</script>

<header class="space-y-1.5 border-b pb-3">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h1 class="min-w-0 text-lg font-bold tracking-tight break-words">{title}</h1>
		{#if badgeLabel}
			<Badge variant={badgeVariant} class="shrink-0 text-[10px]">{badgeLabel}</Badge>
		{/if}
	</div>
	<p class="text-xs leading-relaxed break-words text-muted-foreground">{subtitle}</p>
</header>
