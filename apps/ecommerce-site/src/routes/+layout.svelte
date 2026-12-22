<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import { deLocalizeUrl, getLocale, getTextDirection, localizeHref } from '#lib/paraglide/runtime.js';
	import { BASE_LOCALE, EU_LOCALES } from '#lib/locale-data.js';
	import LanguageSwitcher from '#lib/components/LanguageSwitcher.svelte';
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

<header class="site-header">
	<LanguageSwitcher />
</header>

<!-- Keyed on the URL so the page re-renders its text in the new language after a switch. -->
{#key page.url.pathname}
	{@render children()}
{/key}
