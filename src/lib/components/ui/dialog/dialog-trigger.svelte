<script>
	import { Dialog as DialogPrimitive } from 'bits-ui';

	/** @type {{ ref?: HTMLElement | null, type?: 'button' | 'submit' | 'reset', [key: string]: any }} */
	let { ref = $bindable(null), type = 'button', ...restProps } = $props();
</script>

<DialogPrimitive.Trigger bind:ref data-slot="dialog-trigger" {type} {...restProps} />
