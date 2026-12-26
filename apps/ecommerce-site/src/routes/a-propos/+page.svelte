<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { localizeHref } from '#lib/paraglide/runtime.js';

	// Each argument pairs a buyer question with the fact that answers it. Keep them in this order.
	const AXES = [1, 2, 3, 4, 5, 6] as const;
	const TITLES = {
		1: m.about_axis_1_title,
		2: m.about_axis_2_title,
		3: m.about_axis_3_title,
		4: m.about_axis_4_title,
		5: m.about_axis_5_title,
		6: m.about_axis_6_title
	};
	const TEXTS = {
		1: m.about_axis_1_text,
		2: m.about_axis_2_text,
		3: m.about_axis_3_text,
		4: m.about_axis_4_text,
		5: m.about_axis_5_text,
		6: m.about_axis_6_text
	};
</script>

<Seo title={`${m.nav_about()} — ${m.site_title()}`} description={m.about_lede()} />

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container page">
	<header class="intro">
		<p class="eyebrow">{m.nav_about()}</p>
		<h1>{m.about_title()}</h1>
		<p class="lede">{m.about_lede()}</p>
	</header>

	<ol class="axes">
		{#each AXES as n (n)}
			<li class="card axis">
				<span class="num">{String(n).padStart(2, '0')}</span>
				<h2>{TITLES[n]()}</h2>
				<p>{TEXTS[n]()}</p>
			</li>
		{/each}
	</ol>

	<section class="card cta">
		<p class="note">{m.about_note()}</p>
		<div class="cta-row">
			<a class="button" href={localizeHref('/create')}>{m.about_cta()}</a>
			<a class="legal" href={localizeHref('/mentions-legales')}>{m.legal_link()}</a>
		</div>
	</section>
</main>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.page {
		display: grid;
		gap: var(--space-2xl);
		padding-block: var(--space-2xl);
	}

	.intro {
		display: grid;
		gap: var(--space-sm);
		max-width: 720px;
	}

	.eyebrow {
		font-family: var(--font-mono, monospace);
		font-size: 12px;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		color: var(--color-on-surface-variant);
		margin: 0;
	}

	.intro h1 {
		font-size: 44px;
		line-height: 1.1;
	}

	.lede {
		font-size: 19px;
		line-height: 1.5;
		color: var(--color-on-surface-variant);
		margin: 0;
	}

	.axes {
		display: grid;
		gap: var(--space-lg);
		padding: 0;
		margin: 0;
		list-style: none;
		grid-template-columns: 1fr;
	}

	.axis {
		display: grid;
		gap: var(--space-sm);
		align-content: start;
	}

	.num {
		font-family: var(--font-mono, monospace);
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	.axis h2 {
		font-size: 22px;
		line-height: 1.2;
		margin: 0;
	}

	.axis p {
		margin: 0;
	}

	.cta {
		display: grid;
		gap: var(--space-md);
	}

	.note {
		margin: 0;
		font-size: 13px;
		color: var(--color-on-surface-variant);
	}

	.cta-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-lg);
	}

	.legal {
		font-size: 14px;
		color: var(--color-on-surface);
	}

	@media (min-width: 700px) {
		.axes {
			grid-template-columns: 1fr 1fr;
		}
	}

	@media (min-width: 960px) {
		.axes {
			grid-template-columns: 1fr 1fr 1fr;
		}
	}
</style>
