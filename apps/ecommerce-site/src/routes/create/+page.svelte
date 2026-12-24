<script lang="ts">
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { EU_LOCALES, NATIVE_NAMES } from '#lib/locale-data.js';
	import { defaultBookLanguage } from '#lib/book-language.js';
	import { validateBirth, type BirthError, type BirthErrors, type BirthInput } from '#lib/birth-data.js';
	import { loadDraft, saveDraft } from '#lib/draft.js';
	import { CITIES, findCity } from '#lib/cities.js';
	import { cart } from '#lib/cart.svelte.js';
	import { EDITIONS, formatEuro } from '#lib/editions.js';
	import { SAMPLE_CHART } from '#lib/chart-sample.js';
	import { formatDegree, houseOf, ROMAN, signIndex, signKey } from '#lib/astro.js';
	import { signName } from '#lib/sign-names.js';
	import Stepper from '#lib/components/Stepper.svelte';
	import BookCover from '#lib/components/BookCover.svelte';
	import NatalWheel from '#lib/components/NatalWheel.svelte';
	import ZodiacGlyph from '#lib/components/ZodiacGlyph.svelte';

	let form = $state<BirthInput>({
		firstName: '',
		dedication: '',
		birthDate: '',
		birthTime: '',
		timeUnknown: false,
		birthPlace: '',
		bookLanguage: defaultBookLanguage(getLocale())
	});
	let step = $state(0); // 0 identity, 1 birth, 2 preview
	let attempted = $state(false);
	let cityListOpen = $state(false);
	let timeHelpOpen = $state(false);
	let ready = $state(false);
	let restored = $state(false);

	const errors: BirthErrors = $derived(validateBirth(form));
	const shown: BirthErrors = $derived(attempted ? errors : {});
	const stepFields: Record<number, (keyof BirthErrors)[]> = {
		0: ['firstName'],
		1: ['birthDate', 'birthTime', 'birthPlace']
	};

	const messageFor: Record<BirthError, () => string> = {
		first_name_missing: () => m.error_first_name(),
		date_invalid: () => m.error_date_invalid(),
		date_future: () => m.error_date_future(),
		date_too_old: () => m.error_date_too_old(),
		time_invalid: () => m.error_time_invalid(),
		place_missing: () => m.error_place_missing()
	};

	const steps = $derived([
		{ title: m.step_identity(), hint: m.step_identity_hint() },
		{ title: m.step_birth(), hint: m.step_birth_hint() },
		{ title: m.step_preview(), hint: m.step_preview_hint() }
	]);

	const city = $derived(findCity(form.birthPlace));
	// Suggestions narrow as the visitor types, and disappear once a city is picked, so they never cover the submit button.
	const matchingCities = $derived(CITIES.filter((c) => c.label.toLowerCase().includes(form.birthPlace.trim().toLowerCase())));
	const showCities = $derived(cityListOpen && !city && matchingCities.length > 0);
	const firstName = $derived(form.firstName.trim() || 'Camille');

	// Date as 14·10·1994, place as PARIS, for the cover line.
	const coverMeta = $derived.by(() => {
		const [y, mo, d] = form.birthDate.split('-');
		const date = y && mo && d ? `${d}·${mo}·${y}` : '';
		const time = form.timeUnknown ? '' : form.birthTime;
		const place = form.birthPlace.split(',')[0]?.trim().toUpperCase() ?? '';
		return [date, time, place].filter(Boolean).join(' · ');
	});

	// Sun, Moon and Ascendant of the sample chart, for the three summary cards.
	const bigThree = $derived.by(() => {
		const sun = SAMPLE_CHART.planets.find((p) => p.id === 'sun');
		const moon = SAMPLE_CHART.planets.find((p) => p.id === 'moon');
		const rows = [
			{ label: m.planet_sun(), longitude: sun?.longitude ?? 0 },
			{ label: m.planet_moon(), longitude: moon?.longitude ?? 0 },
			{ label: m.planet_ascendant(), longitude: SAMPLE_CHART.ascendant }
		];
		return rows.map((row) => ({
			...row,
			index: signIndex(row.longitude),
			sign: signName(signKey(row.longitude)),
			house: ROMAN[houseOf(row.longitude, SAMPLE_CHART.cusps) - 1],
			degree: formatDegree(row.longitude)
		}));
	});

	onMount(() => {
		// Read the draft only in the browser, and only after the form exists.
		const draft = loadDraft(localStorage);
		if (draft) {
			form = { ...form, ...draft };
			restored = true;
		}
		ready = true;
	});

	// Save on every change, once the stored draft has been read (so defaults never overwrite it).
	$effect(() => {
		if (ready) saveDraft(localStorage, $state.snapshot(form));
	});

	function goTo(target: number) {
		attempted = false;
		step = target;
	}

	// Moves on only when the fields of the current step are valid; otherwise shows the errors.
	function continueFrom(current: number) {
		attempted = true;
		cityListOpen = false;
		const invalid = (stepFields[current] ?? []).some((field) => errors[field]);
		if (!invalid) goTo(current + 1);
	}

	function pickCity(label: string) {
		form.birthPlace = label;
		cityListOpen = false;
	}

	function addToCart() {
		cart.quantity = Math.max(cart.quantity, 1);
		cart.open = true;
	}

	const price = formatEuro(EDITIONS[1].price, getLocale());
</script>

<svelte:head>
	<title>{m.create_title()}</title>
</svelte:head>

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container-focused page">
	<header class="intro">
		<div class="intro-row">
			<div class="intro-text">
				<p class="eyebrow">{m.create_eyebrow()}</p>
				<h1>
					{m.create_title()}
				</h1>
			</div>
			<span class="mono step-counter">{m.step_counter({ current: step + 1, total: 3 })}</span>
		</div>

		<Stepper labels={steps} current={step} onselect={goTo} />
	</header>

	{#if step === 0}
		<div class="layout">
			<section class="form-col" aria-labelledby="create-heading">
				<div class="heading">
					<h2 id="create-heading">{m.create_heading()}</h2>
					<p class="lede">{m.create_identity_intro()}</p>
				</div>

				{#if restored}
					<p role="status" class="hint">{m.draft_restored()}</p>
				{/if}

				<form novalidate onsubmit={(event) => (event.preventDefault(), continueFrom(0))}>
					<div class="field">
						<label for="firstName">{m.field_first_name()}</label>
						<input
							id="firstName"
							name="firstName"
							autocomplete="given-name"
							maxlength="60"
							placeholder={m.field_first_name_placeholder()}
							bind:value={form.firstName}
							aria-invalid={shown.firstName ? 'true' : undefined}
							aria-describedby={shown.firstName ? 'firstName-error firstName-hint' : 'firstName-hint'}
						/>
						<p id="firstName-hint" class="hint">{m.field_first_name_hint()}</p>
						{#if shown.firstName}<p id="firstName-error" class="error">{messageFor[shown.firstName]()}</p>{/if}
					</div>

					<div class="field">
						<div class="label-row">
							<label for="dedication">{m.field_dedication()}</label>
							<span class="hint">{m.field_optional()}</span>
						</div>
						<textarea
							id="dedication"
							name="dedication"
							rows="3"
							maxlength="180"
							placeholder={m.field_dedication_placeholder()}
							aria-describedby="dedication-hint"
							bind:value={form.dedication}
						></textarea>
						<p id="dedication-hint" class="hint">{m.dedication_hint()}</p>
					</div>

					<div class="field">
						<label for="bookLanguage">{m.book_language_label()}</label>
						<select id="bookLanguage" name="bookLanguage" bind:value={form.bookLanguage}>
							{#each EU_LOCALES as code (code)}
								<option value={code}>{NATIVE_NAMES[code]}</option>
							{/each}
						</select>
						<p class="hint">{m.book_language_hint()}</p>
					</div>

					<div class="actions">
						<button class="button" type="submit">{m.continue_button()}</button>
					</div>
				</form>
			</section>

			<aside class="card side" aria-labelledby="unknown-heading">
				<h2 id="unknown-heading">{m.unknown_title()}</h2>
				<p class="hint">{m.unknown_text()}</p>
				<a class="text-link" href={localizeHref('/#editions')}>{m.unknown_cta()}</a>
			</aside>
		</div>
	{:else if step === 1}
		<div class="layout">
			<section class="form-col" aria-labelledby="birth-heading">
				<div class="heading">
					<h2 id="birth-heading">{m.birth_heading()}</h2>
					<p class="lede">{m.birth_intro()}</p>
				</div>

				<form novalidate onsubmit={(event) => (event.preventDefault(), continueFrom(1))}>
					<div class="pair">
						<div class="field">
							<label for="birthDate">{m.field_birth_date()}</label>
							<input
								id="birthDate"
								name="birthDate"
								type="date"
								min="1900-01-01"
								bind:value={form.birthDate}
								aria-invalid={shown.birthDate ? 'true' : undefined}
								aria-describedby={shown.birthDate ? 'birthDate-error' : undefined}
							/>
							{#if shown.birthDate}<p id="birthDate-error" class="error">{messageFor[shown.birthDate]()}</p>{/if}
						</div>

						<div class="field">
							<div class="label-row">
								<label for="birthTime">{m.field_birth_time()}</label>
								<button type="button" class="help" aria-expanded={timeHelpOpen} aria-controls="time-help" onclick={() => (timeHelpOpen = !timeHelpOpen)}>
									{m.field_time_help_toggle()}
								</button>
							</div>
							<input
								id="birthTime"
								name="birthTime"
								type="time"
								disabled={form.timeUnknown}
								bind:value={form.birthTime}
								aria-invalid={shown.birthTime ? 'true' : undefined}
								aria-describedby={shown.birthTime ? 'birthTime-error' : undefined}
							/>
							<label class="inline">
								<input type="checkbox" bind:checked={form.timeUnknown} />
								{m.field_time_unknown()}
							</label>
							{#if timeHelpOpen}
								<div id="time-help" class="note" role="note">
									<p class="label-strong">{m.field_time_help_title()}</p>
									<p class="hint">{m.field_time_help_text()}</p>
								</div>
							{/if}
							{#if shown.birthTime}<p id="birthTime-error" class="error">{messageFor[shown.birthTime]()}</p>{/if}
						</div>
					</div>

					<div class="field place">
						<label for="birthPlace">{m.field_birth_place()}</label>
						<input
							id="birthPlace"
							name="birthPlace"
							autocomplete="off"
							maxlength="120"
							placeholder={m.field_birth_place_placeholder()}
							bind:value={form.birthPlace}
							onfocus={() => (cityListOpen = true)}
							onblur={() => setTimeout(() => (cityListOpen = false), 150)}
							onkeydown={(event) => event.key === 'Escape' && (cityListOpen = false)}
							aria-invalid={shown.birthPlace ? 'true' : undefined}
							aria-describedby={shown.birthPlace ? 'birthPlace-error' : undefined}
						/>
						{#if showCities}
							<ul class="suggestions" role="listbox" aria-label={m.field_birth_place()}>
								{#each matchingCities as option (option.label)}
									<li>
										<button type="button" role="option" aria-selected={city?.label === option.label} onmousedown={() => pickCity(option.label)}>
											<span>{option.label}</span>
											<span class="mono">{option.utc}</span>
										</button>
									</li>
								{/each}
							</ul>
						{/if}
						{#if shown.birthPlace}<p id="birthPlace-error" class="error">{messageFor[shown.birthPlace]()}</p>{/if}

						<div class="resolved">
							<span class="kicker">
								<span class="dot" aria-hidden="true"></span>
								{m.field_resolved_label()}
							</span>
							<span class="mono">{city ? `${city.coordinates} · ${city.utc}` : m.field_resolved_empty()}</span>
						</div>
					</div>

					<div class="actions split">
						<button class="button button-secondary" type="button" onclick={() => goTo(0)}>{m.step_back()}</button>
						<button class="button" type="submit">{m.birth_generate()}</button>
					</div>
				</form>

				<p class="hint privacy">{m.privacy_notice()}</p>
			</section>

			<aside class="card side" aria-labelledby="precision-heading">
				<div class="side-head">
					<h2 id="precision-heading">{m.precision_title()}</h2>
					<span class="mono">{m.precision_source()}</span>
				</div>
				<p class="hint">{m.precision_text()}</p>
				<dl class="facts mono">
					<div><dt>{m.precision_houses()}</dt><dd>Placidus</dd></div>
					<div><dt>{m.precision_zodiac()}</dt><dd>{m.precision_tropical()}</dd></div>
				</dl>
			</aside>
		</div>
	{:else}
		<div class="preview">
			<div class="cover-stage">
				<BookCover name={firstName} meta={coverMeta} />
			</div>

			<div class="preview-side">
				<div class="heading">
					<p class="kicker">{m.preview_eyebrow()}</p>
					<h2>{m.preview_title({ name: firstName })}</h2>
					<p class="lede">{m.preview_text()}</p>
				</div>

				<ul class="big-three">
					{#each bigThree as row (row.label)}
						<li class="card-row">
							<div class="glyph"><ZodiacGlyph index={row.index} label={row.sign} /></div>
							<div class="row-text">
								<span class="kicker">{row.label}</span>
								<span class="row-title">{m.placement({ sign: row.sign, house: row.house })}</span>
							</div>
							<span class="mono degree">{row.degree}</span>
						</li>
					{/each}
				</ul>

				<div class="chart-note">
					<NatalWheel compact label={m.preview_wheel_label()} />
				</div>

				<div class="buy">
					<div class="spec">
						<span class="hint">{m.preview_spec()}</span>
						<span class="title-price">{price}</span>
					</div>
					<div class="actions split">
						<button class="button button-secondary" type="button" onclick={() => goTo(1)}>{m.preview_edit()}</button>
						<button class="button" type="button" onclick={addToCart}>{m.preview_add_to_cart({ price })}</button>
					</div>
				</div>
			</div>
		</div>
	{/if}
</main>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.page {
		display: grid;
		gap: var(--space-xl);
		padding-block: var(--space-2xl);
	}

	.intro {
		display: grid;
		gap: var(--space-lg);
		padding-bottom: var(--space-lg);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.intro-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-md);
	}

	.intro-text {
		display: grid;
		gap: var(--space-xs);
	}

	.intro h1 {
		font-size: 36px;
	}

	.step-counter {
		color: var(--color-on-surface-variant);
	}

	.lede {
		color: var(--color-on-surface-variant);
		max-width: 60ch;
	}

	.layout {
		display: grid;
		gap: var(--space-xl);
		align-items: start;
	}

	.heading {
		display: grid;
		gap: var(--space-xs);
		margin-bottom: var(--space-sm);
	}

	.heading h2 {
		font-size: 26px;
	}

	.label-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-sm);
	}

	.help {
		font: inherit;
		font-size: 12px;
		color: var(--color-on-surface-variant);
		background: none;
		border: 0;
		padding: 0;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.pair {
		display: grid;
		gap: 0 var(--space-md);
	}

	.inline {
		display: inline-flex;
		gap: var(--space-sm);
		align-items: center;
		font-size: 14px;
	}

	.note {
		display: grid;
		gap: var(--space-xs);
		padding: var(--space-md);
		background: var(--color-surface-container);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
	}

	.label-strong {
		font-size: 13px;
		font-weight: 500;
	}

	.place {
		position: relative;
	}

	.suggestions {
		position: absolute;
		z-index: 5;
		top: 100%;
		left: 0;
		right: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
	}

	.suggestions button {
		display: flex;
		width: 100%;
		justify-content: space-between;
		gap: var(--space-md);
		padding: var(--space-sm) var(--space-md);
		font: inherit;
		font-size: 14px;
		text-align: left;
		color: var(--color-on-surface);
		background: none;
		border: 0;
		cursor: pointer;
	}

	.suggestions button:hover,
	.suggestions button[aria-selected='true'] {
		background: var(--color-surface-container);
	}

	.resolved {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm);
		padding: var(--space-sm) var(--space-md);
		background: var(--color-surface-container);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	.kicker {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		color: var(--color-on-surface);
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 999px;
		background: var(--color-sage);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-md);
		padding-top: var(--space-sm);
	}

	.split {
		justify-content: space-between;
	}



	.privacy {
		margin-top: var(--space-lg);
	}

	.side {
		display: grid;
		gap: var(--space-sm);
	}

	.side h2 {
		font-size: 22px;
	}

	.side-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-sm);
		padding-bottom: var(--space-sm);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.side-head span {
		font-size: 12px;
		color: var(--color-on-surface-variant);
	}

	.text-link {
		justify-self: start;
		margin-top: var(--space-sm);
		font-size: 14px;
		font-weight: 500;
		color: var(--color-on-surface);
		text-underline-offset: 4px;
	}

	.facts {
		display: grid;
		gap: var(--space-xs);
		margin: 0;
		font-size: 12px;
	}

	.facts div {
		display: flex;
		justify-content: space-between;
		gap: var(--space-md);
	}

	.facts dt {
		color: var(--color-on-surface-variant);
	}

	.facts dd {
		margin: 0;
	}

	.preview {
		display: grid;
		gap: var(--space-xl);
		align-items: start;
	}

	.cover-stage {
		display: flex;
		justify-content: center;
		padding: var(--space-xl);
		background: var(--color-surface-container);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
	}

	.preview-side {
		display: grid;
		gap: var(--space-lg);
	}

	.preview-side h2 {
		font-size: 26px;
	}

	.big-three {
		display: grid;
		gap: var(--space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.card-row {
		display: grid;
		grid-template-columns: 44px 1fr auto;
		align-items: center;
		gap: var(--space-md);
		padding: var(--space-md);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
	}

	.glyph {
		width: 44px;
	}

	.row-text {
		display: grid;
		gap: 2px;
	}

	.row-title {
		font-size: 16px;
		font-weight: 500;
	}

	.degree {
		font-size: 13px;
		color: var(--color-on-surface-variant);
	}

	.chart-note {
		display: none;
	}

	.buy {
		display: grid;
		gap: var(--space-md);
		padding-top: var(--space-md);
		border-top: 1px solid var(--color-outline-variant);
	}

	.spec {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-md);
	}

	.title-price {
		font-family: var(--font-display);
		font-size: 22px;
		font-variant-numeric: tabular-nums;
	}


	.error {
		font-size: 13px;
		line-height: 19px;
		color: var(--color-error);
	}

	@media (min-width: 720px) {
		.pair {
			grid-template-columns: 1fr 1fr;
		}
	}

	@media (min-width: 900px) {
		.layout {
			grid-template-columns: 1.6fr 1fr;
		}

		.preview {
			grid-template-columns: 1fr 1fr;
		}

		.chart-note {
			display: block;
			width: min(100%, 260px);
		}
	}
</style>
