<script>
	import { Tabs as TabsPrimitive } from 'bits-ui';
	import { cn } from '#lib/utils.js';

	/** @type {{ ref?: HTMLElement | null, value?: string, class?: string, [key: string]: any }} */
	let {
		ref = $bindable(null),
		value = $bindable(''),
		class: className = undefined,
		...restProps
	} = $props();
</script>

<TabsPrimitive.Root
	bind:ref
	bind:value
	data-slot="tabs"
	class={cn('group/tabs flex flex-col gap-2 data-[orientation=vertical]:flex-row', className)}
	{...restProps}
/>
