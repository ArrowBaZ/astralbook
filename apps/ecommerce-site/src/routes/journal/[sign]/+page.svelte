<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { ZODIAC_SIGNS } from '#lib/zodiac.js';
	import { formatDegree, signKey } from '#lib/astro.js';
	import { signName } from '#lib/sign-names.js';
	import { EDITION_DATE, JOURNAL_SIGNS, SKY, neighbourSlug, journalSign, readingMinutes } from '#lib/journal.js';
	import ZodiacSignMark from '#lib/components/ZodiacSignMark.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const sign = $derived(data.sign);

	const zodiacIndex = (slug: string) => ZODIAC_SIGNS.findIndex((z) => z.key === journalSign(slug)?.key);
	const dateLabel = new Intl.DateTimeFormat(getLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
		new Date(`${EDITION_DATE}T12:00:00`)
	);
	const prev = $derived(journalSign(neighbourSlug(sign.slug, -1)));
	const next = $derived(journalSign(neighbourSlug(sign.slug, 1)));
	const ephemeris = SKY.map((p) => ({
		planet: p.planet,
		value: `${signName(signKey(p.longitude))} ${formatDegree(p.longitude)}`
	}));
	const PLANET_LABEL = {
		sun: () => m.planet_sun(),
		moon: () => m.planet_moon(),
		mercury: () => m.planet_mercury(),
		venus: () => m.planet_venus()
	} as const;
</script>

<Seo title={`${sign.title} — ${signName(sign.key)} — ${m.site_title()}`} description={sign.lead} />

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container page">
	<nav class="breadcrumb" aria-label={m.journal_title()}>
		<a href={localizeHref('/journal')}>{m.article_back({ date: dateLabel })}</a>
	</nav>

	<div class="layout">
		<article class="card article">
			<header class="head">
				<div class="sign-line">
					<svg class="sign-glyph" viewBox="-24 -24 48 48" aria-hidden="true" fill="none">
						<ZodiacSignMark index={zodiacIndex(sign.slug)} x={0} y={0} scale={0.9} gold={1.4} ink={1.4} />
					</svg>
					<span class="title">{signName(sign.key)}</span>
					<span class="mono small">{sign.dates}</span>
				</div>
				<h1>{sign.title}</h1>
				<p class="byline mono small">{m.article_byline()} · {m.journal_minutes({ minutes: readingMinutes(sign) })}</p>
			</header>

			<p class="lead">{sign.lead}</p>

			<section>
				<h2>{m.article_climate()}</h2>
				<p>{sign.climate}</p>
			</section>

			<blockquote class="quote">{sign.quote}</blockquote>

			<section>
				<h2>{m.article_links()}</h2>
				<p>{sign.links}</p>
			</section>

			<aside class="tip">
				<span class="kicker">{m.article_tip()}</span>
				<p>{sign.tip}</p>
			</aside>

			<nav class="pager" aria-label={m.journal_title()}>
				{#if prev}
					<a href={localizeHref(`/journal/${prev.slug}`)} rel="prev">← {m.article_prev({ name: signName(prev.key) })}</a>
				{/if}
				{#if next}
					<a href={localizeHref(`/journal/${next.slug}`)} rel="next">{m.article_next({ name: signName(next.key) })} →</a>
				{/if}
			</nav>
		</article>

		<aside class="side">
			<section class="card ephemeris">
				<h2 class="kicker">{m.article_ephemeris()}</h2>
				<dl>
					{#each ephemeris as row (row.planet)}
						<div>
							<dt>{PLANET_LABEL[row.planet]()}</dt>
							<dd class="mono">{row.value}</dd>
						</div>
					{/each}
				</dl>
				<p class="hint small">{m.journal_sample_note()}</p>
			</section>

			<section class="card choose">
				<h2 class="kicker">{m.article_choose_sign()}</h2>
				<ul>
					{#each JOURNAL_SIGNS as other (other.slug)}
						<li>
							<a href={localizeHref(`/journal/${other.slug}`)} aria-current={other.slug === sign.slug ? 'page' : undefined}>
								{signName(other.key)}
							</a>
						</li>
					{/each}
				</ul>
				<a class="more" href={localizeHref('/journal')}>{m.article_all_signs()}</a>
			</section>

			<section class="card book-cta">
				<p class="kicker">{m.article_book_title()}</p>
				<p class="hint">{m.article_book_text()}</p>
				<a class="button" href={localizeHref('/create')}>{m.article_book_cta()}</a>
			</section>
		</aside>
	</div>
</main>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.page {
		display: grid;
		gap: var(--space-lg);
		padding-block: var(--space-2xl);
	}

	.breadcrumb a {
		font-size: 13px;
		color: var(--color-on-surface-variant);
		text-decoration: none;
	}

	.layout {
		display: grid;
		gap: var(--space-xl);
	}

	.article {
		display: grid;
		gap: var(--space-lg);
	}

	.head {
		display: grid;
		gap: var(--space-sm);
	}

	.sign-line {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
	}

	.sign-glyph {
		width: 32px;
		height: 32px;
		border: 1px solid var(--color-gold);
		border-radius: 50%;
		padding: 4px;
	}

	.title {
		font-size: 15px;
	}

	.small {
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	.head h1 {
		font-size: 40px;
		line-height: 1.1;
	}

	.lead {
		font-size: 19px;
		line-height: 1.5;
	}

	.article section h2 {
		font-size: 22px;
	}

	.quote {
		margin: 0;
		padding-left: var(--space-lg);
		font-size: 22px;
		font-style: italic;
		border-left: 2px solid var(--color-gold);
	}

	.tip {
		display: grid;
		gap: var(--space-xs);
		padding: var(--space-md);
		background: var(--color-surface-container);
		border-radius: var(--radius-sm);
	}

	.kicker {
		font-size: 11px;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		color: var(--color-on-surface-variant);
		margin: 0;
	}

	.pager {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-md);
		padding-top: var(--space-md);
		border-top: 1px solid var(--color-outline-variant);
		font-size: 14px;
	}

	.pager a,
	.more {
		color: var(--color-on-surface);
		text-decoration: none;
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.side {
		display: grid;
		gap: var(--space-lg);
		align-content: start;
	}

	.ephemeris dl {
		display: grid;
		gap: var(--space-sm);
		margin: var(--space-md) 0;
	}

	.ephemeris dl div {
		display: flex;
		justify-content: space-between;
		gap: var(--space-md);
		padding-bottom: var(--space-xs);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.ephemeris dt {
		font-size: 14px;
	}

	.ephemeris dd {
		margin: 0;
		font-size: 13px;
	}

	.choose ul {
		list-style: none;
		padding: 0;
		margin: var(--space-md) 0;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-xs) var(--space-md);
	}

	.choose a {
		font-size: 14px;
		color: var(--color-on-surface);
		text-decoration: none;
	}

	.choose a[aria-current='page'] {
		font-weight: 600;
		text-decoration: underline;
	}

	.book-cta {
		display: grid;
		gap: var(--space-sm);
	}

	.book-cta .hint {
		margin: 0;
	}

	@media (min-width: 960px) {
		.layout {
			grid-template-columns: minmax(0, 1fr) 320px;
			align-items: start;
		}
	}
</style>
