<script>
	import { mode, setMode } from 'mode-watcher';
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { preferences, t } from '#lib/stores/preferences.svelte.js';
</script>

<div class="space-y-4">
	<h1 class="text-lg font-bold tracking-tight">{t('nav.passenger.profile')}</h1>

	<Card.Root>
		<Card.Header class="pb-3">
			<Card.Title class="text-sm">{t('settings.appearance')}</Card.Title>
		</Card.Header>
		<Card.Content class="space-y-3">
			<div class="flex items-center justify-between gap-2">
				<span class="text-xs font-medium">{t('settings.theme')}</span>
				<div class="flex gap-1.5">
					<Button
						size="xs"
						variant={mode.current === 'light' ? 'default' : 'outline'}
						onclick={() => setMode('light')}
					>
						{t('settings.light')}
					</Button>
					<Button
						size="xs"
						variant={mode.current === 'dark' ? 'default' : 'outline'}
						onclick={() => setMode('dark')}
					>
						{t('settings.dark')}
					</Button>
				</div>
			</div>

			<div class="flex items-center justify-between gap-2">
				<span class="text-xs font-medium">{t('settings.language')}</span>
				<div class="flex gap-1.5">
					<Button
						size="xs"
						variant={preferences.language === 'en' ? 'default' : 'outline'}
						onclick={() => preferences.setLanguage('en')}
					>
						{t('settings.english')}
					</Button>
					<Button
						size="xs"
						variant={preferences.language === 'ar' ? 'default' : 'outline'}
						onclick={() => preferences.setLanguage('ar')}
					>
						{t('settings.arabic')}
					</Button>
				</div>
			</div>
		</Card.Content>
	</Card.Root>

	<StateNotice
		kind="info"
		title={t('nav.passenger.profile')}
		description={t('shell.passengerProfileReady')}
	/>
</div>
