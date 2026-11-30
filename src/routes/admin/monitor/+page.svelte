<script>
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { t } from '#lib/stores/preferences.svelte.js';
</script>

<div class="space-y-4">
	<h1 class="text-lg font-bold tracking-tight">{t('nav.admin.monitor')}</h1>
	<StateNotice
		kind="info"
		title={t('nav.admin.monitor')}
		description={t('shell.adminMonitorReady')}
	/>
</div>
