<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { deLocalizeUrl, getLocale, localizeHref, setLocale } from '#lib/paraglide/runtime.js';
	import { EU_LOCALES, NATIVE_NAMES, type Locale } from '#lib/locale-data.js';

	let open = $state(false);
	let announcement = $state('');

	// The same page in another language: route, query string and fragment are kept.
	const routePath = $derived(deLocalizeUrl(page.url).pathname);
	const current = $derived(getLocale());

	function hrefFor(code: Locale): string {
		return localizeHref(routePath, { locale: code }) + page.url.search + page.url.hash;
	}

	// Client-side navigation: the layout, scroll position and any form state on the page survive.
	// The cart is kept on the server, keyed by the visitor, not by the URL, so it survives too.
	async function choose(code: Locale, event: MouseEvent) {
		if (code === current) return;
		event.preventDefault();
		await setLocale(code, { reload: false });
		// shortcut: the target is a localized URL, not a route ID, so resolve() cannot type it; switch when paths.base is set
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		await goto(hrefFor(code), { reset: false });
		announcement = m.language_changed({ language: NATIVE_NAMES[code] });
		open = false;
	}
</script>

<div class="language-switcher">
	<button
		type="button"
		aria-expanded={open}
		aria-controls="language-list"
		onclick={() => (open = !open)}
	>
		{m.language_switch_label()}: {NATIVE_NAMES[current]}
	</button>

	{#if open}
		<ul id="language-list" class="language-list" aria-label={m.language_switch_label()}>
			{#each EU_LOCALES as code (code)}
				<li>
					<!-- The link works without JavaScript; with JavaScript the change happens in place. -->
					<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={hrefFor(code)}
						hreflang={code}
						lang={code}
						aria-current={code === current ? 'true' : undefined}
						onclick={(event) => choose(code, event)}
					>
						{NATIVE_NAMES[code]}
					</a>
				</li>
			{/each}
		</ul>
	{/if}

	<p class="visually-hidden" aria-live="polite">{announcement}</p>
</div>

<style>
	.language-switcher {
		position: relative;
	}

	.language-list {
		position: absolute;
		right: 0;
		max-height: 60vh;
		overflow-y: auto;
		margin: 0;
		padding: 0.5rem 0;
		list-style: none;
		background: Canvas;
		border: 1px solid CanvasText;
	}

	.language-list a {
		display: block;
		padding: 0.25rem 1rem;
		white-space: nowrap;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
</style>
