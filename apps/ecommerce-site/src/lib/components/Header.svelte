<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { isJournalLocale } from '#lib/locale-data.js';
	import LanguageSwitcher from '#lib/components/LanguageSwitcher.svelte';
	import { cart, itemCount } from '#lib/cart.svelte.js';
	import { page } from '$app/state';

	const onPreview = $derived(page.url.pathname.endsWith('/preview'));
	const journalOpen = $derived.by(() => {
		void page.url.pathname;
		return isJournalLocale(getLocale());
	});
</script>

<header class="site-header">
	<div class="container header-inner">
		<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a class="brand" href={localizeHref('/')}>
			<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
				<circle cx="12" cy="12" r="9.5" style:stroke="var(--color-gold)" stroke-width="1" />
				<circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1" />
				<line x1="12" y1="2.5" x2="12" y2="21.5" style:stroke="var(--color-gold)" stroke-width="0.75" />
				<line x1="2.5" y1="12" x2="21.5" y2="12" style:stroke="var(--color-gold)" stroke-width="0.75" />
			</svg>
			<span>{m.site_title()}</span>
		</a>

		<nav class="main-nav" aria-label={m.nav_label()}>
			<a href={localizeHref('/#editions')}>{m.nav_book()}</a>
			<a href={localizeHref('/preview')} aria-current={onPreview ? 'page' : undefined}>{m.nav_horoscope()}</a>
			{#if journalOpen}<a href={localizeHref('/journal')}>{m.nav_journal()}</a>{/if}
			<a href={localizeHref('/a-propos')}>{m.nav_about()}</a>
		</nav>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->

		<div class="header-actions">
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a class="button button-primary-soft" href={localizeHref('/create')}>{m.nav_create()}</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
			<button type="button" class="bag" aria-label={m.cart_open({ count: itemCount() })} onclick={() => (cart.open = true)}>
				<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path d="M5 8h14l-1 12H6L5 8Z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" />
					<path d="M9 8V6.5a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.1" />
				</svg>
				<span class="badge mono">{itemCount()}</span>
			</button>
			<LanguageSwitcher />
		</div>
	</div>
</header>

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 30;
		background: var(--color-surface);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.header-inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm) var(--space-lg);
		min-height: 64px;
		padding-block: var(--space-sm);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-sm);
		font-family: var(--font-display);
		font-size: 22px;
		text-decoration: none;
	}

	.brand svg {
		width: 24px;
		height: 24px;
		flex: none;
	}

	.main-nav {
		display: none;
		gap: var(--space-xl);
		font-size: 14px;
		color: var(--color-on-surface-variant);
	}

	.main-nav a {
		text-decoration: none;
	}

	.main-nav a:hover,
	.main-nav a[aria-current='page'] {
		color: var(--color-on-surface);
	}

	.main-nav a[aria-current='page'] {
		text-decoration: underline;
		text-underline-offset: 6px;
	}

	@media (min-width: 960px) {
		.main-nav {
			display: flex;
		}
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: var(--space-md);
	}

	.header-actions .button {
		min-height: 40px;
		padding: 0 var(--space-md);
	}

	.button-primary-soft {
		display: none;
	}

	@media (min-width: 560px) {
		.button-primary-soft {
			display: inline-flex;
		}
	}

	.bag {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		padding: 0;
		color: var(--color-on-surface);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
		cursor: pointer;
	}

	.bag:hover {
		background: var(--color-surface-container);
	}

	.bag svg {
		width: 20px;
		height: 20px;
	}

	.badge {
		position: absolute;
		top: -6px;
		right: -6px;
		min-width: 16px;
		height: 16px;
		padding-inline: 4px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 11px;
		color: var(--color-on-primary);
		background: var(--color-primary);
		border-radius: 999px;
	}
</style>
