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
	data-slot="card-content"
	class={cn('flex flex-col gap-3 px-(--card-spacing)', className)}
	{...restProps}
>
	{@render children?.()}
</div>
