<script>
	import { Select as SelectPrimitive } from 'bits-ui';
	import ChevronUpIcon from '@lucide/svelte/icons/chevron-up';
	import { cn } from '#lib/utils.js';

	/** @type {{ ref?: HTMLElement | null, class?: string, [key: string]: any }} */
	let { ref = $bindable(null), class: className = undefined, ...restProps } = $props();
</script>

<SelectPrimitive.ScrollUpButton
	bind:ref
	data-slot="select-scroll-up-button"
	class={cn(
		"z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
		className
	)}
	{...restProps}
>
	<ChevronUpIcon />
</SelectPrimitive.ScrollUpButton>
