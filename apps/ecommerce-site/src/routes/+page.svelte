<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { EDITIONS, formatEuro, type EditionId } from '#lib/editions.js';
	import { HOUSE_TEXTS } from '#lib/chart-sample.js';
	import NatalWheel from '#lib/components/NatalWheel.svelte';
	import BookCover from '#lib/components/BookCover.svelte';

	const copy: Record<
		EditionId,
		{ name: () => string; text: () => string; points: (() => string)[]; cta: () => string; ctaHref: string }
	> = {
		generic: {
			name: () => m.edition_generic_name(),
			text: () => m.edition_generic_text(),
			points: [() => m.edition_generic_point_1(), () => m.edition_generic_point_2()],
			cta: () => m.edition_generic_cta(),
			ctaHref: '/create'
		},
		personalised: {
			name: () => m.edition_personalised_name(),
			text: () => m.edition_personalised_text(),
			points: [() => m.edition_personalised_point_1(), () => m.edition_personalised_point_2(), () => m.edition_personalised_point_3()],
			cta: () => m.nav_create(),
			ctaHref: '/create'
		},
		premium: {
			name: () => m.edition_premium_name(),
			text: () => m.edition_premium_text(),
			points: [() => m.edition_premium_point_1(), () => m.edition_premium_point_2()],
			cta: () => m.edition_premium_cta(),
			ctaHref: '/preview'
		}
	};

	let spread = $state<'intro' | 'houses'>('intro');
	const sampleHouse = HOUSE_TEXTS[0];
	const sampleHouseFourth = HOUSE_TEXTS[3];
</script>

<Seo title={m.site_title()} description={m.home_lede()} />

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main>
	<section class="hero container">
		<div class="hero-text">
			<p class="eyebrow">{m.home_eyebrow()}</p>
			<h1>
				{m.home_heading()} <em>{m.home_heading_em()}</em>
			</h1>
			<p class="lede">{m.home_lede()}</p>
			<div class="hero-actions">
				<a class="button" href={localizeHref('/create')}>{m.nav_create()}</a>
				<a class="text-link" href={localizeHref('/#editions')}>{m.home_discover_generic()}</a>
			</div>
		</div>

		<figure class="hero-visual">
			<div class="wheel-frame">
				<NatalWheel label={m.home_wheel_label()} />
			</div>
			<figcaption class="mono">{m.home_wheel_caption()}</figcaption>
		</figure>
	</section>

	<section class="trust container" aria-label={m.home_trust_label()}>
		<p>{m.trust_ephemeris()}</p>
		<p>{m.trust_cover()}</p>
		<p>{m.trust_preview()}</p>
		<p>{m.trust_print()}</p>
	</section>

	<section id="editions" class="editions container" aria-labelledby="editions-heading">
		<div class="section-head">
			<div class="section-title">
				<p class="eyebrow">{m.editions_eyebrow()}</p>
				<h2 id="editions-heading">{m.editions_heading()}</h2>
			</div>
			<p class="lede small">{m.editions_intro()}</p>
		</div>

		<ul class="edition-list">
			{#each EDITIONS as edition (edition.id)}
				<li class={['card edition', { featured: edition.featured }]}>
					<div class="edition-head">
						<h3>{copy[edition.id].name()}</h3>
						<span class="mono price">{formatEuro(edition.price, getLocale())}</span>
					</div>
					<p class="edition-text">{copy[edition.id].text()}</p>
					<ul class="points">
						{#each copy[edition.id].points as point, i (i)}
							<li>{point()}</li>
						{/each}
					</ul>
					<a class={edition.featured ? 'button' : 'button button-secondary'} href={localizeHref(copy[edition.id].ctaHref)}>
						{copy[edition.id].cta()}
					</a>
				</li>
			{/each}
		</ul>
	</section>

	<section id="feuilleter" class="journal" aria-labelledby="journal-heading">
		<div class="container journal-inner">
			<div class="section-head">
				<div class="section-title">
					<p class="eyebrow">{m.journal_eyebrow()}</p>
					<h2 id="journal-heading">{m.journal_heading()}</h2>
				</div>
				<div class="tabs" role="tablist" aria-label={m.journal_tabs_label()}>
					<button
						type="button"
						role="tab"
						aria-selected={spread === 'intro'}
						class={{ active: spread === 'intro' }}
						onclick={() => (spread = 'intro')}>{m.journal_tab_intro()}</button
					>
					<button
						type="button"
						role="tab"
						aria-selected={spread === 'houses'}
						class={{ active: spread === 'houses' }}
						onclick={() => (spread = 'houses')}>{m.journal_tab_houses()}</button
					>
				</div>
			</div>

			{#if spread === 'intro'}
				<div class="spread" role="tabpanel">
					<div class="page">
						<span class="mono">{m.spread_intro_page()}</span>
						<div class="page-body">
							<h3 class="italic">{m.spread_intro_title({ name: 'Camille' })}</h3>
							<p class="hint">{m.spread_intro_text({ date: '14 octobre 1994', time: '08 h 42' })}</p>
						</div>
						<span class="mono">{m.spread_intro_coordinates()}</span>
					</div>
					<div class="page page-wheel">
						<span class="mono">{m.spread_wheel_caption()}</span>
						<div class="wheel-small"><NatalWheel compact /></div>
						<div class="page-foot">
							<span class="kicker">{m.spread_domification()}</span>
							<a class="text-link" href={localizeHref('/preview')}>{m.spread_houses_link()}</a>
						</div>
					</div>
				</div>
			{:else}
				<div class="spread" role="tabpanel">
					<div class="page">
						<div class="page-top">
							<span class="mono">{m.spread_house_chapter({ house: 'I' })}</span>
						</div>
						<div class="page-body">
							<h3>{sampleHouse.title}</h3>
							<p class="hint">{sampleHouse.excerpt}</p>
						</div>
						<span class="mono">{m.spread_page({ page: sampleHouse.page })}</span>
					</div>
					<div class="page">
						<div class="page-top">
							<span class="mono">{m.spread_house_chapter({ house: 'IV' })}</span>
						</div>
						<div class="page-body">
							<h3>{sampleHouseFourth.title}</h3>
							<p class="hint">{sampleHouseFourth.excerpt}</p>
						</div>
						<span class="mono">{m.spread_page({ page: sampleHouseFourth.page })}</span>
					</div>
				</div>
			{/if}
		</div>
	</section>

	<section class="covers container" aria-label={m.home_covers_label()}>
		<BookCover name="Camille" meta="14·10·1994 · 08:42 · PARIS" />
		<p class="hint">{m.home_covers_text()}</p>
	</section>
</main>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	main {
		display: grid;
		gap: var(--space-3xl);
	}

	.hero {
		display: grid;
		gap: var(--space-2xl);
		align-items: center;
		padding-block: var(--space-2xl);
	}

	.hero-text {
		display: grid;
		gap: var(--space-md);
		justify-items: start;
	}

	.hero h1 {
		font-size: 48px;
		line-height: 54px;
		letter-spacing: -0.5px;
	}

	.hero h1 em {
		display: block;
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-lg);
		padding-top: var(--space-sm);
	}

	.text-link {
		font-size: 14px;
		font-weight: 500;
		color: var(--color-on-surface);
		text-underline-offset: 4px;
	}

	.lede {
		color: var(--color-on-surface-variant);
		max-width: 60ch;
	}

	.lede.small {
		font-size: 14px;
		max-width: 44ch;
	}

	.hero-visual {
		margin: 0;
		display: grid;
		justify-items: center;
		gap: var(--space-sm);
	}

	.wheel-frame {
		width: min(100%, 380px);
		padding: var(--space-lg);
		background: var(--color-surface-container);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
	}

	.hero-visual figcaption,
	.mono {
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	.trust {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--space-md);
		padding-block: var(--space-lg);
		border-block: 1px solid var(--color-outline-variant);
		font-size: 13px;
		color: var(--color-on-surface);
	}

	.trust p::before {
		content: '';
		display: inline-block;
		width: 6px;
		height: 6px;
		margin-right: var(--space-sm);
		border-radius: 999px;
		background: var(--color-sage);
		vertical-align: middle;
	}

	.section-head {
		display: grid;
		gap: var(--space-md);
	}

	.section-title {
		display: grid;
		gap: var(--space-xs);
	}

	.editions {
		display: grid;
		gap: var(--space-xl);
	}

	.edition-list {
		display: grid;
		gap: var(--space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.edition {
		display: grid;
		gap: var(--space-md);
		align-content: start;
	}

	.edition.featured {
		background: var(--color-surface-container);
		border-color: var(--color-primary);
	}

	.edition-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-sm);
	}

	.edition h3 {
		font-size: 22px;
	}

	.price {
		font-size: 15px;
		color: var(--color-on-surface);
	}

	.edition-text {
		color: var(--color-on-surface-variant);
	}

	.points {
		display: grid;
		gap: var(--space-xs);
		margin: 0;
		padding: var(--space-md) 0 0;
		list-style: none;
		border-top: 1px solid var(--color-outline-variant);
		font-size: 13px;
	}

	.points li::before {
		content: '✓';
		margin-right: var(--space-sm);
		color: var(--color-sage);
	}



	.journal {
		padding-block: var(--space-2xl);
		background: var(--color-surface-container);
		border-block: 1px solid var(--color-outline-variant);
	}

	.journal-inner {
		display: grid;
		gap: var(--space-xl);
	}

	.tabs {
		display: inline-flex;
		align-self: start;
		gap: var(--space-xs);
		padding: var(--space-xs);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
	}

	.tabs button {
		font: inherit;
		font-size: 12px;
		font-weight: 500;
		padding: var(--space-xs) var(--space-md);
		color: var(--color-on-surface-variant);
		background: transparent;
		border: 0;
		border-radius: var(--radius-sm);
		cursor: pointer;
	}

	.tabs button.active {
		color: var(--color-on-primary);
		background: var(--color-primary);
	}

	.spread {
		display: grid;
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	.page {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--space-lg);
		min-height: 300px;
		padding: var(--space-xl);
	}

	.page + .page {
		border-top: 1px solid var(--color-outline-variant);
	}

	.page-body {
		display: grid;
		gap: var(--space-md);
	}

	.page-body h3 {
		font-size: 26px;
		line-height: 32px;
		font-weight: 500;
	}

	.page-wheel {
		align-items: stretch;
	}

	.wheel-small {
		width: min(100%, 240px);
		margin-inline: auto;
	}

	.page-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		padding-top: var(--space-sm);
		border-top: 1px solid var(--color-outline-variant);
	}


	.italic {
		font-style: italic;
	}

	.covers {
		display: grid;
		justify-items: center;
		gap: var(--space-md);
		text-align: center;
	}

	.hint {
		font-size: 14px;
		line-height: 22px;
		color: var(--color-on-surface-variant);
	}

	@media (min-width: 720px) {
		.hero {
			grid-template-columns: 1.2fr 1fr;
		}

		.trust {
			grid-template-columns: repeat(4, 1fr);
		}

		.section-head {
			grid-template-columns: 1fr auto;
			align-items: end;
		}

		.edition-list {
			grid-template-columns: repeat(3, 1fr);
		}

		.spread {
			grid-template-columns: 1fr 1fr;
		}

		.page + .page {
			border-top: 0;
			border-left: 1px solid var(--color-outline-variant);
		}
	}
</style>
