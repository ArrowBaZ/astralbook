<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { loadDraft } from '#lib/draft.js';
	import type { BirthInput } from '#lib/birth-data.js';
	import { APPROXIMATE, formatCoordinates } from '#lib/communes.js';
	import { cart } from '#lib/cart.svelte.js';
	import { track } from '#lib/analytics.js';
	import { EDITIONS, formatEuro } from '#lib/editions.js';
	import { HOUSE_TEXTS, SAMPLE_CHART, cuspSign, type PlanetId } from '#lib/chart-sample.js';
	import { formatDegree, houseOf, ROMAN, signKey } from '#lib/astro.js';
	import { signName } from '#lib/sign-names.js';
	import NatalWheel from '#lib/components/NatalWheel.svelte';

	const PLANET_NAMES: Record<PlanetId, () => string> = {
		sun: () => m.planet_sun(),
		moon: () => m.planet_moon(),
		mercury: () => m.planet_mercury(),
		venus: () => m.planet_venus(),
		mars: () => m.planet_mars(),
		jupiter: () => m.planet_jupiter()
	};

	const ELEMENTS = [
		{ name: () => m.element_water(), value: SAMPLE_CHART.elements.water },
		{ name: () => m.element_air(), value: SAMPLE_CHART.elements.air },
		{ name: () => m.element_earth(), value: SAMPLE_CHART.elements.earth },
		{ name: () => m.element_fire(), value: SAMPLE_CHART.elements.fire }
	];

	let draft = $state<Partial<BirthInput>>({});
	let houseNumber = $state(1);

	onMount(() => {
		draft = loadDraft(localStorage) ?? {};
	});

	const name = $derived(draft.firstName?.trim() || 'Camille');
	const place = $derived(draft.birthPlace?.split(',')[0]?.trim() || 'Paris');
	const coordinates = $derived(formatCoordinates(draft.birthLat ?? APPROXIMATE.lat, draft.birthLon ?? APPROXIMATE.lon));
	const dateLabel = $derived.by(() => {
		if (!draft.birthDate) return '14 OCT. 1994';
		const date = new Date(`${draft.birthDate}T00:00:00`);
		return Number.isNaN(date.getTime())
			? draft.birthDate
			: new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(date).toUpperCase();
	});
	const timeLabel = $derived(draft.timeUnknown ? m.field_time_unknown() : (draft.birthTime || '08:42'));

	// The sample chart's planets, placed in their houses for the list.
	const placements = $derived(
		SAMPLE_CHART.planets.map((planet) => ({
			id: planet.id,
			name: PLANET_NAMES[planet.id](),
			house: ROMAN[houseOf(planet.longitude, SAMPLE_CHART.cusps) - 1],
			degree: formatDegree(planet.longitude),
			sign: signName(signKey(planet.longitude))
		}))
	);

	// Sun and Moon are already in the legend above the wheel, so the list shows the other planets.
	const otherPlacements = $derived(placements.filter((row) => row.id !== 'sun' && row.id !== 'moon'));
	const sunSign = $derived(SAMPLE_CHART.planets[0]);
	const moonSign = $derived(SAMPLE_CHART.planets[1]);

	function addToCart() {
		track('cart_add', '/preview');
		cart.quantity = Math.max(cart.quantity, 1);
		cart.open = true;
	}

	const price = formatEuro(EDITIONS[1].price, getLocale());
	const houseIndex = $derived(houseNumber - 1);
	const house = $derived(HOUSE_TEXTS[houseIndex]);
</script>

<Seo title={m.preview_page_title({ name })} description={m.preview_text()} />

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container page">
	<header class="intro">
		<div class="intro-text">
			<p class="eyebrow">{m.preview_page_eyebrow()}</p>
			<h1>{m.preview_page_heading({ name })}</h1>
			<p class="mono meta">{dateLabel} · {timeLabel} UTC+1 · {place} ({coordinates})</p>
		</div>
		<div class="intro-actions">
			<a class="button button-secondary" href={localizeHref('/create')}>{m.preview_edit()}</a>
			<button type="button" class="button" onclick={addToCart}>{m.preview_buy({ price })}</button>
		</div>
	</header>

	<section class="chart-grid">
		<div class="panel wheel-panel">
			<div class="panel-head">
				<span class="kicker">{m.wheel_section_label()}</span>
				<span class="mono">{m.wheel_zodiac_label()}</span>
			</div>
			<div class="wheel-box">
				<NatalWheel activeHouse={houseNumber} label={m.preview_wheel_label()} />
			</div>

			<ul class="legend">
				<li>
					<span class="kicker">{m.planet_sun()}</span>
					<span class="mono">{signName(signKey(sunSign.longitude))} {formatDegree(sunSign.longitude)}</span>
				</li>
				<li>
					<span class="kicker">{m.planet_moon()}</span>
					<span class="mono">{signName(signKey(moonSign.longitude))} {formatDegree(moonSign.longitude)}</span>
				</li>
				<li>
					<span class="kicker">{m.planet_ascendant()}</span>
					<span class="mono">{signName(cuspSign(0))} {formatDegree(SAMPLE_CHART.ascendant)}</span>
				</li>
			</ul>

			<div class="elements">
				<span class="kicker">{m.elements_label()}</span>
				<div class="element-grid">
					{#each ELEMENTS as element (element.name())}
						<div class="element">
							<span>{element.name()}</span>
							<span class="mono">{element.value}%</span>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<div class="houses">
			<div class="houses-head">
				<p class="eyebrow">{m.houses_eyebrow()}</p>
				<h2>{m.houses_heading()}</h2>
				<p class="lede">{m.houses_intro()}</p>
			</div>

			<div class="house-buttons" role="tablist" aria-label={m.houses_tablist_label()}>
				{#each ROMAN as numeral, i (numeral)}
					<button
						type="button"
						role="tab"
						aria-selected={houseNumber === i + 1}
						class={{ active: houseNumber === i + 1 }}
						onclick={() => (houseNumber = i + 1)}>{numeral}</button
					>
				{/each}
			</div>

			<article class="card excerpt">
				<div class="excerpt-head">
					<span class="kicker">{m.preview_house_tag({ house: ROMAN[houseIndex] })}</span>
					<span class="mono">{signName(cuspSign(houseIndex))} {formatDegree(SAMPLE_CHART.cusps[houseIndex])}</span>
				</div>
				<h3>{house.title}</h3>
				<p class="lede">{house.excerpt}</p>
				<div class="excerpt-foot">
					<span class="mono">{m.preview_excerpt_page({ page: house.page })}</span>
					<span class="hint">{m.preview_excerpt_note()}</span>
				</div>
			</article>

			<div class="card positions">
				<span class="kicker">{m.positions_label()}</span>
				<ul>
					{#each otherPlacements as row (row.id)}
						<li>
							<span>{row.name} · {m.placement_house({ house: row.house })}</span>
							<span class="mono">{row.degree} {row.sign}</span>
						</li>
					{/each}
				</ul>
			</div>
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
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-lg);
		padding-bottom: var(--space-lg);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.intro-text {
		display: grid;
		gap: var(--space-xs);
	}

	.intro h1 {
		font-size: 36px;
	}

	.meta {
		font-size: 13px;
		color: var(--color-on-surface-variant);
	}

	.intro-actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-md);
	}


	.chart-grid {
		display: grid;
		gap: var(--space-xl);
		align-items: start;
	}

	.panel {
		display: grid;
		gap: var(--space-lg);
		padding: var(--space-lg);
		background: var(--color-surface-container);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
	}

	.panel-head {
		display: flex;
		justify-content: space-between;
		gap: var(--space-sm);
		padding-bottom: var(--space-sm);
		border-bottom: 1px solid var(--color-outline-variant);
		font-size: 12px;
	}

	.wheel-box {
		width: min(100%, 420px);
		margin-inline: auto;
	}


	.legend {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-sm);
		margin: 0;
		padding: var(--space-sm) 0 0;
		list-style: none;
		text-align: center;
		border-top: 1px solid var(--color-outline-variant);
	}

	.legend li {
		display: grid;
		gap: 2px;
		font-size: 12px;
	}

	.elements {
		display: grid;
		gap: var(--space-xs);
		padding-top: var(--space-sm);
		border-top: 1px solid var(--color-outline-variant);
	}

	.element-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--space-xs);
	}

	.element {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-xs);
		padding: var(--space-xs) var(--space-sm);
		font-size: 13px;
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
	}

	.element .mono {
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	.houses {
		display: grid;
		gap: var(--space-lg);
	}

	.houses-head {
		display: grid;
		gap: var(--space-xs);
	}

	.houses-head h2 {
		font-size: 26px;
	}

	.lede {
		color: var(--color-on-surface-variant);
	}

	.house-buttons {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--space-xs);
	}

	.house-buttons button {
		font-family: var(--font-mono);
		font-size: 13px;
		padding: var(--space-sm);
		color: var(--color-on-surface);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
		cursor: pointer;
	}

	.house-buttons button:hover {
		background: var(--color-surface-container);
	}

	.house-buttons button.active {
		color: var(--color-on-primary);
		background: var(--color-primary);
		border-color: var(--color-primary);
	}

	.excerpt {
		display: grid;
		gap: var(--space-md);
	}

	.excerpt-head,
	.excerpt-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm);
		font-size: 12px;
	}

	.excerpt-head {
		padding-bottom: var(--space-sm);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.excerpt-foot {
		padding-top: var(--space-sm);
		border-top: 1px solid var(--color-outline-variant);
		color: var(--color-on-surface-variant);
	}

	.excerpt h3 {
		font-size: 24px;
		line-height: 30px;
	}

	.hint {
		font-size: 13px;
		color: var(--color-on-surface-variant);
	}

	.positions {
		display: grid;
		gap: var(--space-sm);
	}

	.positions ul {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-sm) var(--space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.positions li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-sm);
		padding-bottom: var(--space-xs);
		border-bottom: 1px solid var(--color-outline-variant);
		font-size: 14px;
	}

	.positions li .mono {
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	@media (min-width: 560px) {
		.positions ul {
			grid-template-columns: 1fr 1fr;
		}
	}

	@media (min-width: 900px) {
		.chart-grid {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
