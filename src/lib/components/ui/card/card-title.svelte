<script>
	import { cn } from '#lib/utils.js';
	/** @type {{ ref?: HTMLElement | null, class?: string, children?: import('svelte').Snippet, [key: string]: any }} */
	let {
		ref = $bindable(null),
		class: className = undefined,
		children = undefined,
		...restProps
	} = $props();
</script>

<div
	bind:this={ref}
	data-slot="card-title"
	class={cn('text-base leading-normal font-medium group-data-[size=sm]/card:text-sm', className)}
	{...restProps}
>
	{@render children?.()}
</div>
