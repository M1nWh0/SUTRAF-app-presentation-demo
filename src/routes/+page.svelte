<script>
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import BusFrontIcon from '@lucide/svelte/icons/bus-front';
	import SteeringWheelIcon from '@lucide/svelte/icons/life-buoy';
	import SlidersHorizontalIcon from '@lucide/svelte/icons/sliders-horizontal';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import KeyRoundIcon from '@lucide/svelte/icons/key-round';
	import AppHeader from '#lib/components/shell/AppHeader.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { DEMO_ACCOUNTS, authenticateDemoAccount } from '#lib/config/demo-accounts.js';
	import { t } from '#lib/stores/preferences.svelte.js';

	const roleIcons = {
		passenger: BusFrontIcon,
		driver: SteeringWheelIcon,
		admin: SlidersHorizontalIcon
	};

	let username = $state('');
	let password = $state('');
	let loginError = $state('');

	/** @param {SubmitEvent} event */
	async function handleDemoLogin(event) {
		event.preventDefault();
		loginError = '';
		const account = authenticateDemoAccount(username, password);
		if (!account) {
			loginError = t('landing.invalidCredentials');
			return;
		}
		await goto(resolve(/** @type {'/passenger' | '/driver' | '/admin'} */ (account.homePath)));
	}

	/** @param {(typeof DEMO_ACCOUNTS)[number]} account */
	function fillDemoAccount(account) {
		username = account.username;
		password = account.password;
		loginError = '';
	}
</script>

<AppHeader />

<main class="flex flex-1 flex-col gap-5 p-4 pb-6">
	<section class="space-y-2 pt-1">
		<Badge variant="secondary" class="text-[11px] font-medium">{t('app.subtitle')}</Badge>
		<h1 class="text-xl font-bold tracking-tight">{t('landing.heroTitle')}</h1>
		<p class="text-sm leading-relaxed text-muted-foreground">{t('landing.heroBody')}</p>
	</section>

	<section aria-label={t('landing.heroTitle')} class="grid grid-cols-1 gap-3">
		{#each DEMO_ACCOUNTS as account (account.id)}
			{@const Icon = roleIcons[account.role]}
			<a
				href={resolve(/** @type {'/passenger' | '/driver' | '/admin'} */ (account.homePath))}
				class="group flex items-center gap-3.5 rounded-xl border bg-card p-3.5 transition-colors outline-none hover:border-primary/50 hover:bg-accent/30 focus-visible:ring-2 focus-visible:ring-ring"
			>
				<div
					class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary"
				>
					<Icon class="size-5" />
				</div>
				<div class="min-w-0 flex-1 space-y-0.5">
					<div class="flex flex-wrap items-center gap-1.5">
						<span class="text-sm font-semibold">{t(account.titleKey)}</span>
						<Badge variant="outline" class="shrink-0 text-[10px]">{t(account.badgeKey)}</Badge>
					</div>
					<p class="text-xs leading-snug break-words text-muted-foreground">
						{t(account.descriptionKey)}
					</p>
				</div>
				<ChevronRightIcon
					class="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
				/>
			</a>
		{/each}
	</section>

	<Card.Root>
		<Card.Header class="pb-3">
			<div class="flex items-center gap-2">
				<KeyRoundIcon class="size-4 shrink-0 text-primary" />
				<Card.Title class="text-sm">{t('landing.demoAccessTitle')}</Card.Title>
			</div>
			<Card.Description class="text-xs leading-relaxed">
				{t('landing.demoAccessNote')}
			</Card.Description>
		</Card.Header>
		<Card.Content class="space-y-3">
			<div class="flex flex-wrap gap-1.5">
				{#each DEMO_ACCOUNTS as account (account.id)}
					<Button
						type="button"
						variant="outline"
						size="xs"
						onclick={() => fillDemoAccount(account)}
					>
						{t('landing.prefill')}: {account.username}
					</Button>
				{/each}
			</div>

			<form onsubmit={handleDemoLogin} class="space-y-2.5">
				<div class="space-y-1">
					<Label for="demo-username" class="text-xs">{t('landing.usernameLabel')}</Label>
					<Input
						id="demo-username"
						bind:value={username}
						placeholder="passenger / driver / admin"
						autocomplete="username"
						class="h-9 text-sm"
					/>
				</div>
				<div class="space-y-1">
					<Label for="demo-password" class="text-xs">{t('landing.passwordLabel')}</Label>
					<Input
						id="demo-password"
						type="password"
						bind:value={password}
						placeholder="sutraf-demo"
						autocomplete="current-password"
						class="h-9 text-sm"
					/>
				</div>
				{#if loginError}
					<p role="alert" class="text-xs text-destructive">{loginError}</p>
				{/if}
				<Button type="submit" class="w-full" size="sm">
					{t('landing.signInButton')}
				</Button>
			</form>
		</Card.Content>
	</Card.Root>

	<p class="mt-auto text-center text-[11px] leading-relaxed text-muted-foreground">
		{t('app.demoNotice')}
	</p>
</main>
