<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { cart } from '#lib/cart.svelte.js';
	import { BUNDLES, EDITIONS, formatEuro, type EditionId } from '#lib/editions.js';
	import NatalWheel from '#lib/components/NatalWheel.svelte';
	import BookCover from '#lib/components/BookCover.svelte';

	type GalleryId = 'cover' | 'intro' | 'wheel';

	const EDITION_COPY: Record<EditionId, { name: () => string; desc: () => string }> = {
		generic: { name: () => m.edition_generic_name(), desc: () => m.product_edition_generic_desc() },
		personalised: { name: () => m.edition_personalised_name(), desc: () => m.product_edition_standard_desc() },
		premium: { name: () => m.edition_premium_name(), desc: () => m.product_edition_premium_desc() }
	};

	const BUNDLE_LABEL = [
		{ title: () => m.bundle_solo(), hint: () => m.bundle_solo_hint() },
		{ title: () => m.bundle_duo(), hint: () => m.bundle_duo_hint() },
		{ title: () => m.bundle_tribu(), hint: () => m.bundle_tribu_hint() }
	];

	const FAQ = [
		{ q: () => m.faq_q1(), a: () => m.faq_a1() },
		{ q: () => m.faq_q2(), a: () => m.faq_a2() },
		{ q: () => m.faq_q3(), a: () => m.faq_a3() }
	];

	const CONTENTS = [
		() => m.product_content_1(),
		() => m.product_content_2(),
		() => m.product_content_3(),
		() => m.product_content_4()
	];

	let edition = $state<EditionId>('personalised');
	let bundle = $state(0);
	let gallery = $state<GalleryId>('cover');

	// Schema.org Product for search engines and shopping agents: the three editions as offers, prices from EDITIONS.
	const PRODUCT_LD = {
		'@context': 'https://schema.org',
		'@type': 'Product',
		name: m.product_title(),
		description: m.product_lede(),
		brand: { '@type': 'Brand', name: 'Éditions Célestes' },
		category: 'Personalised books',
		offers: EDITIONS.map((e) => ({
			'@type': 'Offer',
			name: EDITION_COPY[e.id].name(),
			price: String(e.price),
			priceCurrency: 'EUR',
			availability: 'https://schema.org/InStock'
		}))
	};

	const unit = $derived(EDITIONS.find((e) => e.id === edition)?.price ?? 89);
	const discount = $derived(BUNDLES[bundle].discount);
	const copies = $derived(BUNDLES[bundle].copies);
	const total = $derived(unit * copies - discount);
	const totalLabel = $derived(formatEuro(total, getLocale()));

	// Puts the chosen edition and bundle in the cart, then goes to the configurator to fill in the details.
	function personalise() {
		cart.edition = edition;
		cart.unitPrice = unit;
		cart.quantity = copies;
		cart.discount = discount;
	}
</script>

<Seo title={m.product_title()} description={m.product_lede()} />

<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- static JSON from our own constants, '<' escaped; no user input -->
	{@html `<script type="application/ld+json">${JSON.stringify(PRODUCT_LD).split('<').join(String.fromCharCode(92) + 'u003c')}</script>`}
</svelte:head>

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container page">
	<div class="split">
		<div class="gallery">
			<div class="stage card">
				{#if gallery === 'cover'}
					<div class="stage-cover"><BookCover name="Camille" meta="14·10·1994 · 08:42 · PARIS" /></div>
				{:else if gallery === 'intro'}
					<div class="spread-page">
						<div class="row mono">
							<span>{m.gallery_intro_page()}</span>
							<span>{m.gallery_intro_meta()}</span>
						</div>
						<div class="page-copy">
							<h2 class="italic">{m.gallery_intro_title({ name: 'Camille' })}</h2>
							<p class="lede">{m.gallery_intro_text()}</p>
						</div>
						<span class="mono foot">{m.gallery_intro_foot()}</span>
					</div>
				{:else}
					<div class="spread-page centered">
						<div class="wheel-small"><NatalWheel compact label={m.gallery_wheel_label()} /></div>
						<span class="mono foot">{m.gallery_wheel_caption()}</span>
					</div>
				{/if}
			</div>

			<div class="thumbs" role="tablist" aria-label={m.gallery_label()}>
				<button type="button" role="tab" aria-selected={gallery === 'cover'} class={{ active: gallery === 'cover' }} onclick={() => (gallery = 'cover')}>{m.gallery_cover()}</button>
				<button type="button" role="tab" aria-selected={gallery === 'intro'} class={{ active: gallery === 'intro' }} onclick={() => (gallery = 'intro')}>{m.gallery_intro()}</button>
				<button type="button" role="tab" aria-selected={gallery === 'wheel'} class={{ active: gallery === 'wheel' }} onclick={() => (gallery = 'wheel')}>{m.gallery_wheel()}</button>
			</div>
		</div>

		<div class="buy">
			<div class="title-block">
				<p class="eyebrow">{m.product_eyebrow()}</p>
				<div class="title-row">
					<h1>{m.product_title()}</h1>
					<span class="price mono">{totalLabel}</span>
				</div>
				<p class="lede">{m.product_lede()}</p>
			</div>

			<fieldset class="choice">
				<legend class="kicker">{m.product_step_edition()}</legend>
				<div class="editions">
					{#each EDITIONS as item (item.id)}
						<label class={['option', { selected: edition === item.id }]}>
							<input type="radio" name="edition" value={item.id} bind:group={edition} />
							<span class="option-main">
								<span class="option-title">
									{EDITION_COPY[item.id].name()}
									{#if item.id === 'premium'}<span class="badge">{m.product_badge_premium()}</span>{/if}
								</span>
								<span class="hint">{EDITION_COPY[item.id].desc()}</span>
							</span>
							<span class="mono">{formatEuro(item.price, getLocale())}</span>
						</label>
					{/each}
				</div>
			</fieldset>

			<fieldset class="choice">
				<legend class="kicker">{m.product_step_bundle()}</legend>
				<div class="bundles">
					{#each BUNDLE_LABEL as label, i (i)}
						<label class={['option small', { selected: bundle === i }]}>
							<input type="radio" name="bundle" value={i} bind:group={bundle} />
							<span class="option-title">{label.title()}</span>
							<span class="hint">{label.hint()}</span>
						</label>
					{/each}
				</div>
			</fieldset>

			<div class="cta">
				<a class="button wide" href={localizeHref('/create')} onclick={personalise}>
					{m.product_cta({ price: totalLabel })}
				</a>
				<p class="hint center">{m.product_cta_note()}</p>
			</div>

			<section class="card contents">
				<h2>{m.product_contents_title()}</h2>
				<ul>
					{#each CONTENTS as item, i (i)}
						<li>{item()}</li>
					{/each}
				</ul>
			</section>

			<section class="faq" aria-label={m.faq_label()}>
				{#each FAQ as item, i (i)}
					<details open={i === 0}>
						<summary>{item.q()}</summary>
						<p class="hint">{item.a()}</p>
					</details>
				{/each}
			</section>

		</div>
	</div>
</main>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.page {
		padding-block: var(--space-2xl);
	}

	.split {
		display: grid;
		gap: var(--space-xl);
		align-items: start;
	}

	.gallery {
		display: grid;
		gap: var(--space-md);
	}

	.stage {
		display: grid;
		place-items: center;
		min-height: 420px;
		padding: var(--space-xl);
	}

	.stage-cover {
		width: 100%;
		display: flex;
		justify-content: center;
	}

	.spread-page {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--space-lg);
		width: 100%;
		min-height: 340px;
		padding: var(--space-xl);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
	}

	.spread-page.centered {
		justify-content: center;
		align-items: center;
	}

	.wheel-small {
		width: min(100%, 300px);
	}

	.row {
		display: flex;
		justify-content: space-between;
		gap: var(--space-md);
		padding-bottom: var(--space-sm);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.page-copy {
		display: grid;
		gap: var(--space-md);
	}

	.italic {
		font-style: italic;
		font-size: 26px;
		line-height: 32px;
		font-weight: 500;
	}

	.foot {
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	.thumbs {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-sm);
	}

	.thumbs button {
		font: inherit;
		font-size: 12px;
		font-weight: 500;
		padding: var(--space-sm) var(--space-md);
		color: var(--color-on-surface-variant);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
		cursor: pointer;
	}

	.thumbs button.active {
		color: var(--color-on-surface);
		background: var(--color-surface-container);
		border-color: var(--color-primary);
	}

	.buy {
		display: grid;
		gap: var(--space-xl);
	}

	.title-block {
		display: grid;
		gap: var(--space-xs);
		padding-bottom: var(--space-lg);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.title-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-md);
	}

	.title-block h1 {
		font-size: 36px;
	}

	.price {
		font-size: 20px;
	}

	.lede {
		color: var(--color-on-surface-variant);
	}

	.kicker {
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.6px;
		color: var(--color-on-surface);
	}

	.choice {
		display: grid;
		gap: var(--space-sm);
		margin: 0;
		padding: 0;
		border: 0;
	}

	.choice legend {
		padding: 0;
		margin-bottom: var(--space-sm);
	}

	.editions,
	.bundles {
		display: grid;
		gap: var(--space-sm);
	}

	.option {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		padding: var(--space-md);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
		cursor: pointer;
	}

	.option.selected {
		background: var(--color-surface-container);
		border-color: var(--color-primary);
	}

	.option input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	.option:focus-within {
		outline: 2px solid var(--color-on-surface);
		outline-offset: 3px;
	}

	.option-main {
		display: grid;
		gap: var(--space-xs);
	}

	.option-title {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		font-size: 15px;
		font-weight: 500;
	}

	.badge {
		font-size: var(--text-micro);
		font-weight: 500;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		padding: 1px var(--space-xs);
		border: 1px solid var(--color-gold);
		border-radius: var(--radius-sm);
	}

	.bundles {
		grid-template-columns: repeat(3, 1fr);
	}

	.option.small {
		display: grid;
		gap: var(--space-xs);
		align-content: start;
	}


	.center {
		text-align: center;
	}

	.cta {
		display: grid;
		gap: var(--space-sm);
	}

	.wide {
		width: 100%;
	}

	.contents {
		display: grid;
		gap: var(--space-md);
	}

	.contents h2 {
		font-size: 22px;
	}

	.contents ul {
		display: grid;
		gap: var(--space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 14px;
	}

	.contents li::before {
		content: '✓';
		margin-right: var(--space-sm);
		color: var(--color-sage);
	}

	.faq {
		display: grid;
		border-block: 1px solid var(--color-outline-variant);
	}

	.faq details {
		padding-block: var(--space-md);
	}

	.faq details + details {
		border-top: 1px solid var(--color-outline-variant);
	}

	.faq summary {
		cursor: pointer;
		font-weight: 500;
	}

	.faq p {
		padding-top: var(--space-sm);
	}

	@media (min-width: 900px) {
		.split {
			grid-template-columns: 1fr 1fr;
		}

		.gallery {
			position: sticky;
			top: 96px;
		}
	}
</style>
