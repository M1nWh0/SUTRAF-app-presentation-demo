<script>
	/** @type {{ children: import('svelte').Snippet, class?: string }} */
	let { children, class: className = '' } = $props();
</script>

<div class="flex min-h-dvh w-full justify-center sm:bg-shell-backdrop sm:px-4 sm:py-4">
	<div
		class={[
			'relative flex min-h-dvh w-full max-w-[430px] flex-col overflow-x-clip bg-background sm:min-h-[calc(100dvh-2rem)] sm:rounded-[26px] sm:border sm:shadow-xl',
			className
		]}
	>
		{@render children()}
	</div>
</div>
