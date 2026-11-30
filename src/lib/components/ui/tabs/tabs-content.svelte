<script>
	import { Tabs as TabsPrimitive } from 'bits-ui';
	import { cn } from '#lib/utils.js';

	/** @type {{ ref?: HTMLElement | null, class?: string, value: string, [key: string]: any }} */
	let { ref = $bindable(null), class: className = undefined, value, ...restProps } = $props();
</script>

<TabsPrimitive.Content
	bind:ref
	{value}
	data-slot="tabs-content"
	class={cn('flex-1 text-sm outline-none', className)}
	{...restProps}
/>
