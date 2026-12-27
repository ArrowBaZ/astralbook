<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { ZODIAC_SIGNS } from '#lib/zodiac.js';
	import { formatDegree, signKey } from '#lib/astro.js';
	import { signName } from '#lib/sign-names.js';
	import { EDITION_DATE, FEATURED_SLUG, JOURNAL_SIGNS, SKY, readingMinutes, type Element, type JournalSign } from '#lib/journal.js';
	import ZodiacSignMark from '#lib/components/ZodiacSignMark.svelte';

	const ELEMENT_NAMES: Record<Element, () => string> = {
		fire: () => m.element_fire(),
		earth: () => m.element_earth(),
		air: () => m.element_air(),
		water: () => m.element_water()
	};
	const ELEMENTS: Element[] = ['fire', 'earth', 'air', 'water'];

	let filter = $state<'all' | Element>('all');

	const dateLabel = $derived(
		new Intl.DateTimeFormat(getLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
			new Date(`${EDITION_DATE}T12:00:00`)
		)
	);
	const visible = $derived(JOURNAL_SIGNS.filter((sign) => filter === 'all' || sign.element === filter));
	const featured = $derived(JOURNAL_SIGNS.find((sign) => sign.slug === FEATURED_SLUG) ?? JOURNAL_SIGNS[0]);

	const sun = SKY.find((p) => p.planet === 'sun');
	const moon = SKY.find((p) => p.planet === 'moon');
	const skyLine = $derived(
		m.journal_sky_line({
			sun: `${signName(signKey(sun?.longitude ?? 0))} ${formatDegree(sun?.longitude ?? 0)}`,
			moon: `${signName(signKey(moon?.longitude ?? 0))} ${formatDegree(moon?.longitude ?? 0)}`
		})
	);

	function zodiacIndex(sign: JournalSign): number {
		return ZODIAC_SIGNS.findIndex((z) => z.key === sign.key);
	}
</script>

<Seo title={`${m.journal_title()} — ${m.site_title()}`} description={m.journal_lede()} />

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container page">
	<section class="masthead">
		<div class="masthead-text">
			<p class="mono eyebrow">{m.journal_page_eyebrow({ date: dateLabel })}</p>
			<h1>{m.journal_title()}</h1>
			<p class="lede">{m.journal_lede()}</p>
		</div>
		<div class="sky card">
			<span class="kicker">{m.journal_sky_label()}</span>
			<span class="mono">{skyLine}</span>
		</div>
	</section>

	<p class="sample-note hint">{m.journal_sample_note()}</p>

	<section class="card featured">
		<div class="featured-text">
			<div class="meta-row">
				<span class="kicker tag">{m.journal_featured()}</span>
				<span class="mono">{signName(featured.key)} · {featured.dates}</span>
			</div>
			<h2>{featured.title}</h2>
			<p class="lede">{featured.lead}</p>
			<div class="featured-foot">
				<a class="button" href={localizeHref(`/journal/${featured.slug}`)}>{m.journal_read_featured()}</a>
				<span class="mono">{m.journal_minutes({ minutes: readingMinutes(featured) })}</span>
			</div>
		</div>
		<div class="featured-mark" aria-hidden="true">
			<svg viewBox="0 0 140 140" fill="none">
				<circle cx="70" cy="70" r="62" style:stroke="var(--color-gold)" stroke-width="0.9" />
				<circle cx="70" cy="70" r="52" style:stroke="var(--color-outline-variant)" stroke-width="0.75" stroke-dasharray="2 3" />
				<ZodiacSignMark index={zodiacIndex(featured)} x={70} y={70} scale={2.2} gold={1.2} ink={1} />
			</svg>
			<span class="mono">{signName(featured.key)}</span>
		</div>
	</section>

	<section class="grid-section">
		<div class="grid-head">
			<div>
				<h2>{m.journal_grid_title()}</h2>
				<p class="hint">{m.journal_grid_hint()}</p>
			</div>
			<div class="filters" role="group" aria-label={m.journal_grid_hint()}>
				<button type="button" aria-pressed={filter === 'all'} class={{ active: filter === 'all' }} onclick={() => (filter = 'all')}
					>{m.journal_filter_all({ count: JOURNAL_SIGNS.length })}</button
				>
				{#each ELEMENTS as element (element)}
					<button type="button" aria-pressed={filter === element} class={{ active: filter === element }} onclick={() => (filter = element)}
						>{ELEMENT_NAMES[element]()}</button
					>
				{/each}
			</div>
		</div>

		<div class="cards">
			{#each visible as sign (sign.slug)}
				<article class="card sign-card">
					<div class="sign-head">
						<span class="sign-glyph" aria-hidden="true">
							<svg viewBox="-24 -24 48 48" fill="none">
								<ZodiacSignMark index={zodiacIndex(sign)} x={0} y={0} scale={0.9} gold={1.4} ink={1.4} />
							</svg>
						</span>
						<div class="sign-name">
							<span class="title">{signName(sign.key)}</span>
							<span class="mono small">{sign.dates}</span>
						</div>
						<span class="kicker element">{ELEMENT_NAMES[sign.element]()}</span>
					</div>
					<h3>{sign.title}</h3>
					<p class="hint">{sign.lead}</p>
					<div class="sign-foot">
						<span class="mono small">{m.journal_minutes({ minutes: readingMinutes(sign) })}</span>
						<a class="more" href={localizeHref(`/journal/${sign.slug}`)}>{m.journal_read()}</a>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section class="card book-cta">
		<div>
			<p class="kicker">{m.journal_book_title()}</p>
			<p class="hint">{m.journal_book_text()}</p>
		</div>
		<a class="button" href={localizeHref('/create')}>{m.journal_book_cta()}</a>
	</section>
</main>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.page {
		display: grid;
		gap: var(--space-2xl);
		padding-block: var(--space-2xl);
	}

	.masthead {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-lg);
		padding-bottom: var(--space-lg);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.masthead-text {
		display: grid;
		gap: var(--space-xs);
		max-width: 640px;
	}

	.masthead h1 {
		font-size: 44px;
		line-height: 1.1;
	}

	.lede {
		color: var(--color-on-surface-variant);
	}

	.sky {
		display: grid;
		gap: var(--space-xs);
		min-width: 240px;
		font-size: 13px;
	}

	.sample-note {
		margin-top: calc(var(--space-lg) * -1);
		font-size: 13px;
	}

	.kicker,
	.eyebrow {
		font-size: 11px;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		color: var(--color-on-surface-variant);
	}

	.eyebrow {
		font-size: 12px;
	}

	.featured {
		display: grid;
		gap: var(--space-xl);
		align-items: center;
	}

	.featured-text {
		display: grid;
		gap: var(--space-md);
	}

	.meta-row,
	.featured-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-md);
		font-size: 12px;
	}

	.tag {
		padding: var(--space-xs) var(--space-sm);
		color: var(--color-on-surface);
		border: 1px solid var(--color-gold);
		border-radius: var(--radius-sm);
	}

	.featured h2 {
		font-size: 34px;
		line-height: 1.15;
	}

	.featured-mark {
		display: grid;
		justify-items: center;
		gap: var(--space-md);
	}

	.featured-mark svg {
		width: min(100%, 220px);
		height: auto;
	}

	.grid-section {
		display: grid;
		gap: var(--space-lg);
	}

	.grid-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-md);
		padding-bottom: var(--space-md);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.grid-head h2 {
		font-size: 26px;
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xs);
	}

	.filters button {
		padding: var(--space-xs) var(--space-md);
		font-size: 13px;
		color: var(--color-on-surface);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
		cursor: pointer;
	}

	.filters button:hover {
		background: var(--color-surface-container);
	}

	.filters button.active {
		color: var(--color-on-primary);
		background: var(--color-primary);
		border-color: var(--color-primary);
	}

	.cards {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-lg);
	}

	.sign-card {
		display: grid;
		gap: var(--space-md);
		align-content: start;
	}

	.sign-head {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
	}

	.sign-glyph {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border: 1px solid var(--color-gold);
		border-radius: 50%;
		background: var(--color-surface-container);
		flex-shrink: 0;
	}

	.sign-glyph svg {
		width: 18px;
		height: 18px;
	}

	.sign-name {
		display: grid;
		flex: 1;
	}

	.title {
		font-size: 15px;
	}

	.small {
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	.element {
		font-size: var(--text-micro);
	}

	.sign-card h3 {
		font-size: 21px;
		line-height: 1.2;
	}

	.sign-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: var(--space-sm);
		border-top: 1px solid var(--color-outline-variant);
	}

	.more {
		font-size: 13px;
		color: var(--color-on-surface);
		text-decoration: none;
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.book-cta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-lg);
	}

	.book-cta .kicker {
		font-size: 12px;
		color: var(--color-on-surface);
		margin: 0 0 var(--space-xs);
	}

	.book-cta .hint {
		margin: 0;
		max-width: 60ch;
	}

	@media (min-width: 700px) {
		.cards {
			grid-template-columns: 1fr 1fr;
		}
	}

	@media (min-width: 960px) {
		.featured {
			grid-template-columns: 1.6fr 1fr;
		}

		.cards {
			grid-template-columns: 1fr 1fr 1fr;
		}
	}
</style>
