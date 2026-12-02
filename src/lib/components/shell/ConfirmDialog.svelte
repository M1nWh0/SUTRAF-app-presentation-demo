<script>
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { t } from '#lib/stores/preferences.svelte.js';

	/**
	 * @type {{
	 *   open?: boolean,
	 *   title: string,
	 *   description: string,
	 *   confirmLabel?: string,
	 *   destructive?: boolean,
	 *   onconfirm: () => void
	 * }}
	 */
	let {
		open = $bindable(false),
		title,
		description,
		confirmLabel = t('admin.deleteButton'),
		destructive = true,
		onconfirm
	} = $props();
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="max-h-[85dvh] max-w-[min(calc(100vw-2rem),360px)] overflow-y-auto p-4">
		<Dialog.Header class="text-start">
			<Dialog.Title class="text-base">{title}</Dialog.Title>
			<Dialog.Description class="text-xs leading-relaxed">{description}</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer class="flex-row flex-wrap justify-end gap-2 pt-2">
			<Button type="button" variant="outline" size="sm" onclick={() => (open = false)}>
				{t('app.cancel')}
			</Button>
			<Button
				type="button"
				variant={destructive ? 'destructive' : 'default'}
				size="sm"
				onclick={() => {
					onconfirm();
					open = false;
				}}
			>
				{confirmLabel}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
