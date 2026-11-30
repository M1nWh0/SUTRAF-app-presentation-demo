<script>
	import { resolve } from '$app/paths';
	import { mode, toggleMode } from 'mode-watcher';
	import SunIcon from '@lucide/svelte/icons/sun';
	import MoonIcon from '@lucide/svelte/icons/moon';
	import ArrowLeftRightIcon from '@lucide/svelte/icons/arrow-left-right';
	import BrandMark from '#lib/components/BrandMark.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { preferences, t } from '#lib/stores/preferences.svelte.js';

	/**
	 * @type {{
	 *   roleBadge?: string,
	 *   roleTone?: 'passenger' | 'driver' | 'admin',
	 *   homeHref?: '/' | '/passenger' | '/driver' | '/admin',
	 *   showRoleSwitch?: boolean,
	 *   extra?: import('svelte').Snippet
	 * }}
	 */
	let {
		roleBadge = '',
		roleTone = 'passenger',
		homeHref = '/',
		showRoleSwitch = false,
		extra = undefined
	} = $props();

	let badgeVariant = $derived(
		/** @type {'default' | 'secondary' | 'outline'} */ (
			roleTone === 'admin' ? 'default' : roleTone === 'driver' ? 'secondary' : 'outline'
		)
	);
</script>

<header
	class="sticky top-0 z-30 border-b bg-background/95 px-3 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur-sm"
>
	<div class="flex items-center justify-between gap-2">
		<div class="flex min-w-0 items-center gap-2">
			<a
				href={resolve(homeHref)}
				class="inline-flex min-w-0 items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
				aria-label={t('app.name')}
			>
				<BrandMark compact />
			</a>
			{#if roleBadge}
				<Badge variant={badgeVariant} class="shrink-0 text-[11px]">{roleBadge}</Badge>
			{/if}
		</div>

		<div class="flex shrink-0 items-center gap-1">
			{#if extra}
				{@render extra()}
			{/if}

			<Button
				variant="ghost"
				size="sm"
				class="h-8 px-2 text-xs font-semibold"
				onclick={() => preferences.toggleLanguage()}
				aria-label={t('app.languageToggle')}
				title={t('app.languageToggle')}
			>
				{t('app.languageShort')}
			</Button>

			<Button
				variant="ghost"
				size="icon-sm"
				onclick={toggleMode}
				aria-label={mode.current === 'dark' ? t('app.themeToLight') : t('app.themeToDark')}
				title={mode.current === 'dark' ? t('app.themeToLight') : t('app.themeToDark')}
			>
				{#if mode.current === 'dark'}
					<SunIcon class="size-4" />
				{:else}
					<MoonIcon class="size-4" />
				{/if}
			</Button>

			{#if showRoleSwitch}
				<a
					href={resolve('/')}
					class="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
					aria-label={t('app.switchRole')}
					title={t('app.switchRole')}
				>
					<ArrowLeftRightIcon class="size-4" />
				</a>
			{/if}
		</div>
	</div>
</header>
