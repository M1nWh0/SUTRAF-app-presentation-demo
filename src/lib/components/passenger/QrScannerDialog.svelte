<script>
	import { onDestroy } from 'svelte';
	import QrCodeIcon from '@lucide/svelte/icons/qr-code';
	import CameraIcon from '@lucide/svelte/icons/camera';
	import VideoOffIcon from '@lucide/svelte/icons/video-off';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { t } from '#lib/stores/preferences.svelte.js';

	/** @type {{ open?: boolean }} */
	let { open = $bindable(false) } = $props();

	/** @type {'idle' | 'active' | 'denied' | 'unavailable'} */
	let cameraState = $state('idle');
	/** @type {HTMLVideoElement | null} */
	let videoEl = $state(null);
	/** @type {MediaStream | null} */
	let mediaStream = $state(null);

	function stopCameraStream() {
		if (mediaStream) {
			for (const track of mediaStream.getTracks()) {
				track.stop();
			}
			mediaStream = null;
		}
		if (videoEl) {
			videoEl.srcObject = null;
		}
		if (cameraState === 'active') {
			cameraState = 'idle';
		}
	}

	async function startCameraPreview() {
		if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
			cameraState = 'unavailable';
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				video: { facingMode: 'environment' },
				audio: false
			});
			mediaStream = stream;
			cameraState = 'active';
			if (videoEl) {
				videoEl.srcObject = stream;
			}
		} catch (err) {
			const name = /** @type {Error} */ (err)?.name ?? '';
			cameraState =
				name === 'NotAllowedError' || name === 'PermissionDeniedError' ? 'denied' : 'unavailable';
		}
	}

	$effect(() => {
		if (videoEl && mediaStream) {
			videoEl.srcObject = mediaStream;
		}
	});

	$effect(() => {
		if (!open) {
			stopCameraStream();
		}
	});

	onDestroy(() => {
		stopCameraStream();
	});
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="max-h-[88dvh] max-w-[min(calc(100vw-2rem),390px)] overflow-y-auto p-4">
		<Dialog.Header class="text-start">
			<Dialog.Title class="flex items-center gap-2 text-base">
				<QrCodeIcon class="size-4 shrink-0 text-primary" />
				<span>{t('profile.qrModalTitle')}</span>
			</Dialog.Title>
			<Dialog.Description class="text-xs leading-relaxed">
				{t('profile.qrModalDesc')}
			</Dialog.Description>
		</Dialog.Header>

		<div class="space-y-3">
			<div
				class="relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-xl border bg-muted p-4 text-center"
			>
				{#if cameraState === 'active'}
					<video
						bind:this={videoEl}
						autoplay
						playsinline
						muted
						class="h-full w-full rounded-lg object-cover"
					></video>
					<div
						class="pointer-events-none absolute inset-10 rounded-xl border-2 border-dashed border-primary/80"
					></div>
				{:else}
					<div
						class="mb-2 flex size-12 items-center justify-center rounded-full border bg-background"
					>
						{#if cameraState === 'denied' || cameraState === 'unavailable'}
							<VideoOffIcon class="size-5 text-muted-foreground" />
						{:else}
							<CameraIcon class="size-5 text-primary" />
						{/if}
					</div>
					<p class="max-w-[240px] text-xs leading-relaxed text-muted-foreground">
						{#if cameraState === 'denied'}
							{t('profile.cameraDenied')}
						{:else if cameraState === 'unavailable'}
							{t('profile.cameraUnavailable')}
						{:else}
							{t('profile.cameraIdle')}
						{/if}
					</p>
				{/if}
			</div>

			{#if cameraState === 'active'}
				<Badge
					variant="secondary"
					class="w-full justify-center py-1 text-center text-[11px] whitespace-normal"
				>
					{t('profile.cameraReady')}
				</Badge>
				<Button type="button" variant="outline" class="w-full" onclick={stopCameraStream}>
					{t('profile.stopCamera')}
				</Button>
			{:else}
				<Button type="button" class="w-full" onclick={startCameraPreview}>
					<CameraIcon class="size-4" />
					<span>{t('profile.startCamera')}</span>
				</Button>
			{/if}
		</div>
	</Dialog.Content>
</Dialog.Root>
