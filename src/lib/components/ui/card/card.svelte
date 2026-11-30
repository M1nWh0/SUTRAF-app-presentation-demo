<script>
	import { cn } from '#lib/utils.js';
	/** @type {{ ref?: HTMLElement | null, class?: string, children?: import('svelte').Snippet, size?: 'default' | 'sm', [key: string]: any }} */
	let {
		ref = $bindable(null),
		class: className = undefined,
		children = undefined,
		size = 'default',
		...restProps
	} = $props();
</script>

<div
	bind:this={ref}
	data-slot="card"
	data-size={size}
	class={cn(
		'group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10 [--card-spacing:--spacing(6)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
