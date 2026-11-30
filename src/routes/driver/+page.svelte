<script>
	import StateNotice from '#lib/components/shell/StateNotice.svelte';
	import { t } from '#lib/stores/preferences.svelte.js';
</script>

<div class="space-y-4">
	<h1 class="text-lg font-bold tracking-tight">{t('roles.driver.title')}</h1>
	<StateNotice kind="info" title={t('nav.driver.trip')} description={t('shell.driverTripReady')} />
</div>
