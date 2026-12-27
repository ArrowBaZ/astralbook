<script lang="ts">
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { isPrivateRoute } from '#lib/seo.js';

	interface Props {
		title: string;
		description: string;
	}

	let { title, description }: Props = $props();

	// Canonical is this language version of the page, without query string (AB-1308).
	const origin = $derived(page.data.siteOrigin);
	const canonical = $derived(origin + page.url.pathname);
	const image = $derived(origin + '/og-image.png');
	// Birth form, checkout and preview stay out of search (AB-1307).
	const noindex = $derived(isPrivateRoute(page.url.pathname));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{/if}
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={m.site_title()} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={image} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
</svelte:head>
