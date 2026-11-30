<script>
	import { Button } from '#lib/components/ui/button/index.js';
	import { toggleMode } from 'mode-watcher';
</script>

<main class="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
	<div
		class="flex size-12 items-center justify-center rounded-xl bg-primary text-xl font-bold text-primary-foreground"
	>
		S
	</div>
	<h1 class="text-2xl font-semibold tracking-tight">SUTRAF</h1>
	<p class="max-w-xs text-sm text-muted-foreground">
		Phase 0 foundation verified. SvelteKit, Svelte 5, Tailwind CSS, shadcn-svelte, and Mode Watcher
		are configured.
	</p>
	<Button onclick={toggleMode} variant="outline">Toggle theme</Button>
</main>
