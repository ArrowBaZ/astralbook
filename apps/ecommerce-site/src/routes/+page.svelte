<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { localizeHref } from '#lib/paraglide/runtime.js';
</script>

<svelte:head>
	<title>{m.site_title()}</title>
</svelte:head>

<main>
	<h1>{m.home_heading()}</h1>
	<p>{m.home_intro()}</p>

	<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<p><a href={localizeHref('/create')}>{m.create_title()}</a></p>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
</main>
