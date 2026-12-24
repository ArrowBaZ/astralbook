<script lang="ts">
	import '../app.css';
	import '@fontsource/cormorant-garamond/400.css';
	import '@fontsource/cormorant-garamond/500.css';
	import '@fontsource/cormorant-garamond/600.css';
	import '@fontsource/cormorant-garamond/400-italic.css';
	import '@fontsource/cormorant-garamond/500-italic.css';
	import '@fontsource/dm-sans/400.css';
	import '@fontsource/dm-sans/500.css';
	import '@fontsource/jetbrains-mono/400.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { deLocalizeUrl, getLocale, getTextDirection, localizeHref } from '#lib/paraglide/runtime.js';
	import { BASE_LOCALE, EU_LOCALES } from '#lib/locale-data.js';
	import Header from '#lib/components/Header.svelte';
	import CartDrawer from '#lib/components/CartDrawer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// One alternate per language, so search engines link the versions of the same page.
	const alternates = $derived(
		EU_LOCALES.map((code) => ({
			code,
			href: new URL(localizeHref(deLocalizeUrl(page.url).pathname, { locale: code }), page.url.origin).href
		}))
	);
	const defaultHref = $derived(alternates.find((a) => a.code === BASE_LOCALE)?.href);

	// A client-side language change does not reload the document, so the server-set lang and dir
	// would stay in the old language. Follow the URL on every navigation.
	$effect(() => {
		void page.url.pathname;
		const locale = getLocale();
		document.documentElement.lang = locale;
		document.documentElement.dir = getTextDirection(locale);
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	{#each alternates as alt (alt.code)}
		<link rel="alternate" hreflang={alt.code} href={alt.href} />
	{/each}
	{#if defaultHref}
		<link rel="alternate" hreflang="x-default" href={defaultHref} />
	{/if}
</svelte:head>

<a class="skip-link" href="#main-content">{m.skip_to_content()}</a>
<Header />
<CartDrawer />

<!-- Keyed on the URL so the page re-renders its text in the new language after a switch. -->
{#key page.url.pathname}
	<div id="main-content" tabindex="-1">
		{@render children()}
	</div>
{/key}

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<footer class="site-footer">
	<div class="container footer-inner">
		<p class="mono">{m.site_title()}</p>
		<p class="hint">{m.footer_tagline()}</p>
		<nav class="footer-nav" aria-label={m.footer_nav_label()}>
			<a href={localizeHref('/journal')}>{m.nav_journal()}</a>
			<a href={localizeHref('/a-propos')}>{m.nav_about()}</a>
			<a href={localizeHref('/mentions-legales')}>{m.legal_link()}</a>
		</nav>
	</div>
</footer>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.site-footer {
		margin-top: var(--space-3xl);
		padding-block: var(--space-xl);
		border-top: 1px solid var(--color-outline-variant);
	}

	.footer-inner {
		display: grid;
		gap: var(--space-xs);
	}

	.footer-nav {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-lg);
		margin-top: var(--space-sm);
		font-size: 14px;
	}

	.footer-nav a {
		color: var(--color-on-surface);
	}

	.hint {
		color: var(--color-on-surface-variant);
		font-size: 13px;
	}
</style>
