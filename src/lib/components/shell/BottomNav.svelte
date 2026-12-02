<script>
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	/**
	 * @typedef {{
	 *   href: '/passenger' | '/passenger/urban' | '/passenger/intercity' | '/passenger/profile' | '/driver' | '/driver/profile' | '/admin' | '/admin/routes' | '/admin/fleet' | '/admin/monitor',
	 *   label: string,
	 *   icon: any,
	 *   exact?: boolean
	 * }} NavItem
	 */

	/** @type {{ items: NavItem[] }} */
	let { items } = $props();

	/**
	 * @param {NavItem} item
	 * @returns {boolean}
	 */
	function isActive(item) {
		const path = page.url.pathname;
		if (item.exact) {
			return path === item.href;
		}
		return path === item.href || path.startsWith(item.href + '/');
	}
</script>

<nav
	aria-label="Primary"
	class="sticky bottom-0 z-30 mt-auto border-t bg-background/95 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-sm"
>
	<ul class="grid gap-1" style={`grid-template-columns: repeat(${items.length}, minmax(0, 1fr))`}>
		{#each items as item (item.href)}
			{@const active = isActive(item)}
			{@const Icon = item.icon}
			<li class="min-w-0">
				<a
					href={resolve(item.href)}
					aria-current={active ? 'page' : undefined}
					class={[
						'flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
						active
							? 'bg-primary/12 font-semibold text-primary'
							: 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
					]}
				>
					<Icon class="size-4 shrink-0" />
					<span class="max-w-full truncate">{item.label}</span>
				</a>
			</li>
		{/each}
	</ul>
</nav>
