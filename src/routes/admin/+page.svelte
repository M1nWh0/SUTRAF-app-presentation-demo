<script>
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { t } from '#lib/stores/preferences.svelte.js';
</script>

<div class="space-y-4">
	<h1 class="text-lg font-bold tracking-tight">{t('roles.admin.title')}</h1>
	<StateNotice
		kind="info"
		title={t('nav.admin.overview')}
		description={t('shell.adminOverviewReady')}
	/>
</div>
