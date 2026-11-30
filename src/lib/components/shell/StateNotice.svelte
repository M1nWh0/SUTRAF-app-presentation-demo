<script>
	import InboxIcon from '@lucide/svelte/icons/inbox';
	import AlertTriangleIcon from '@lucide/svelte/icons/alert-triangle';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import InfoIcon from '@lucide/svelte/icons/info';
	import { Button } from '#lib/components/ui/button/index.js';

	/**
	 * @type {{
	 *   kind?: 'empty' | 'loading' | 'error' | 'info',
	 *   title: string,
	 *   description?: string,
	 *   actionLabel?: string,
	 *   onaction?: () => void
	 * }}
	 */
	let {
		kind = 'empty',
		title,
		description = '',
		actionLabel = '',
		onaction = undefined
	} = $props();
</script>

<div
	role={kind === 'error' ? 'alert' : 'status'}
	class={[
		'flex flex-col items-center justify-center gap-2.5 rounded-xl border p-5 text-center',
		kind === 'error'
			? 'border-destructive/30 bg-destructive/5 text-foreground'
			: 'bg-card text-card-foreground'
	]}
>
	<div
		class={[
			'flex size-10 items-center justify-center rounded-full',
			kind === 'error' ? 'bg-destructive/15 text-destructive' : 'bg-muted text-muted-foreground'
		]}
	>
		{#if kind === 'loading'}
			<LoaderCircleIcon class="size-5 animate-spin" />
		{:else if kind === 'error'}
			<AlertTriangleIcon class="size-5" />
		{:else if kind === 'info'}
			<InfoIcon class="size-5" />
		{:else}
			<InboxIcon class="size-5" />
		{/if}
	</div>

	<div class="space-y-1">
		<h3 class="text-sm font-semibold">{title}</h3>
		{#if description}
			<p class="text-xs leading-relaxed text-muted-foreground">{description}</p>
		{/if}
	</div>

	{#if actionLabel && onaction}
		<Button variant="outline" size="sm" onclick={onaction}>{actionLabel}</Button>
	{/if}
</div>
