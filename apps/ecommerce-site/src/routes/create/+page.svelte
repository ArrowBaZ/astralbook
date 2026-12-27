<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { EU_LOCALES, NATIVE_NAMES } from '#lib/locale-data.js';
	import { defaultBookLanguage } from '#lib/book-language.js';
	import { birthDateFrom, daysInMonth, MIN_YEAR, validateBirth, type BirthError, type BirthErrors, type BirthInput } from '#lib/birth-data.js';
	import { loadDraft, saveDraft } from '#lib/draft.js';
	import { normalizeName, searchCommunes, formatCoordinates, type Commune } from '#lib/communes.js';
	import { parisUtcLabel } from '#lib/timezone.js';
	import { cart } from '#lib/cart.svelte.js';
	import { track } from '#lib/analytics.js';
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
	// Birth date as three selects; form.birthDate is rebuilt from them on each change.
	let birthYear = $state('');
	let birthMonth = $state('');
	let birthDay = $state('');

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

	const currentYear = new Date().getFullYear();
	const years = Array.from({ length: currentYear - MIN_YEAR + 1 }, (_, i) => currentYear - i);
	const monthFormat = new Intl.DateTimeFormat(getLocale(), { month: 'long', timeZone: 'UTC' });
	const monthNames = Array.from({ length: 12 }, (_, i) => monthFormat.format(new Date(Date.UTC(2000, i, 1))));
	// Without a year, February gets 29 days, so a leap day can still be picked first.
	const maxDay = $derived(birthMonth ? daysInMonth(Number(birthYear) || 2000, Number(birthMonth)) : 31);
	const days = $derived(Array.from({ length: maxDay }, (_, i) => i + 1));

	const steps = $derived([
		{ title: m.step_identity(), hint: m.step_identity_hint() },
		{ title: m.step_birth(), hint: m.step_birth_hint() },
		{ title: m.step_preview(), hint: m.step_preview_hint() }
	]);

	// Suggestions come from the commune lookup. They hide once a commune is picked, so they never cover the submit button.
	let suggestions = $state<Commune[]>([]);
	let lookupTimer: ReturnType<typeof setTimeout> | undefined;
	let lookupAbort: AbortController | undefined;
	const showCities = $derived(cityListOpen && form.birthLat === undefined && suggestions.length > 0);
	const coords = $derived(form.birthLat === undefined || form.birthLon === undefined ? undefined : formatCoordinates(form.birthLat, form.birthLon));
	const utc = $derived(parisUtcLabel(form.birthDate, form.birthTime, form.timeUnknown));
	const resolvedText = $derived(form.birthPlace.trim() ? [coords ?? m.field_coords_approx(), utc].filter(Boolean).join(' · ') : m.field_resolved_empty());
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
		const [year = '', month = '', day = ''] = form.birthDate.split('-');
		birthYear = year;
		birthMonth = month ? String(Number(month)) : '';
		birthDay = day ? String(Number(day)) : '';
		ready = true;
	});

	// Save on every change, once the stored draft has been read (so defaults never overwrite it).
	$effect(() => {
		if (ready) saveDraft(localStorage, $state.snapshot(form));
	});

	function onBirthPartChange() {
		if (Number(birthDay) > maxDay) birthDay = String(maxDay);
		form.birthDate = birthDateFrom(birthYear, birthMonth, birthDay);
	}

	function goTo(target: number) {
		if (target !== step) track('create_step', '/create', target);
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

	// Looks the typed text up after a short pause. Any new keystroke drops the picked commune.
	function onPlaceInput() {
		form.birthLat = undefined;
		form.birthLon = undefined;
		cityListOpen = true;
		clearTimeout(lookupTimer);
		lookupTimer = setTimeout(() => void lookup(form.birthPlace), 250);
	}

	async function lookup(text: string) {
		lookupAbort?.abort();
		lookupAbort = new AbortController();
		try {
			suggestions = await searchCommunes(text, lookupAbort.signal);
		} catch (error) {
			if (!(error instanceof DOMException && error.name === 'AbortError')) suggestions = [];
		}
	}

	// Leaving the field without picking: a typed name that equals a commune still gets its coordinates; anything else stays approximate.
	function settlePlace() {
		cityListOpen = false;
		if (form.birthLat !== undefined) return;
		const typed = normalizeName(form.birthPlace.split(',')[0] ?? '');
		const exact = suggestions.find((c) => normalizeName(c.name) === typed);
		if (exact) {
			form.birthLat = exact.lat;
			form.birthLon = exact.lon;
		}
	}

	function pickCity(commune: Commune) {
		form.birthPlace = commune.label;
		form.birthLat = commune.lat;
		form.birthLon = commune.lon;
		cityListOpen = false;
	}

	function addToCart() {
		track('cart_add', '/create');
		cart.quantity = Math.max(cart.quantity, 1);
		cart.open = true;
	}

	const price = formatEuro(EDITIONS[1].price, getLocale());
</script>

<Seo title={m.create_title()} description={m.create_identity_intro()} />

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
						<fieldset class="field date-field" aria-describedby={shown.birthDate ? 'birthDate-error' : undefined}>
							<legend>{m.field_birth_date()}</legend>
							<div class="date-parts">
								<select id="birthDay" aria-label={m.field_birth_day()} bind:value={birthDay} onchange={onBirthPartChange} aria-invalid={shown.birthDate ? 'true' : undefined}>
									<option value="">{m.field_birth_day()}</option>
									{#each days as day (day)}<option value={String(day)}>{day}</option>{/each}
								</select>
								<select id="birthMonth" aria-label={m.field_birth_month()} bind:value={birthMonth} onchange={onBirthPartChange} aria-invalid={shown.birthDate ? 'true' : undefined}>
									<option value="">{m.field_birth_month()}</option>
									{#each monthNames as name, i (i)}<option value={String(i + 1)}>{name}</option>{/each}
								</select>
								<select id="birthYear" aria-label={m.field_birth_year()} bind:value={birthYear} onchange={onBirthPartChange} aria-invalid={shown.birthDate ? 'true' : undefined}>
									<option value="">{m.field_birth_year()}</option>
									{#each years as year (year)}<option value={String(year)}>{year}</option>{/each}
								</select>
							</div>
							{#if shown.birthDate}<p id="birthDate-error" class="error">{messageFor[shown.birthDate]()}</p>{/if}
						</fieldset>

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
							oninput={onPlaceInput}
							onblur={() => setTimeout(settlePlace, 150)}
							onkeydown={(event) => event.key === 'Escape' && (cityListOpen = false)}
							aria-invalid={shown.birthPlace ? 'true' : undefined}
							aria-describedby={shown.birthPlace ? 'birthPlace-error' : undefined}
						/>
						{#if showCities}
							<ul class="suggestions" role="listbox" aria-label={m.field_birth_place()}>
								{#each suggestions as option (option.label)}
									<li>
										<button type="button" role="option" aria-selected={form.birthLat === option.lat && form.birthLon === option.lon} onmousedown={() => pickCity(option)}>
											<span>{option.name}</span>
											<span class="mono">{option.region}</span>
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
							<span class="mono">{resolvedText}</span>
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

	.date-field {
		min-width: 0;
		margin-inline: 0;
		padding: 0;
		border: 0;
		align-content: start;
	}

	.date-field > legend {
		padding: 0;
		margin-bottom: var(--space-xs);
		font-size: 13px;
		font-weight: 500;
		letter-spacing: 0.3px;
	}

	.date-parts {
		display: grid;
		grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.3fr) minmax(0, 1fr);
		align-items: start;
		gap: var(--space-sm);
	}

	.date-parts select {
		padding-inline: var(--space-sm);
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
