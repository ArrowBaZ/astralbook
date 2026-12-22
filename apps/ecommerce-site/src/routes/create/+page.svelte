<script lang="ts">
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { EU_LOCALES, NATIVE_NAMES } from '#lib/locale-data.js';
	import { defaultBookLanguage } from '#lib/book-language.js';
	import { validateBirth, type BirthError, type BirthErrors, type BirthInput } from '#lib/birth-data.js';
	import { loadDraft, saveDraft } from '#lib/draft.js';

	let form = $state<BirthInput>({
		firstName: '',
		dedication: '',
		birthDate: '',
		birthTime: '',
		timeUnknown: false,
		birthPlace: '',
		bookLanguage: defaultBookLanguage(getLocale())
	});
	let submitted = $state(false);
	let ready = $state(false);
	let restored = $state(false);

	const errors: BirthErrors = $derived(validateBirth(form));
	const shown: BirthErrors = $derived(submitted ? errors : {});

	const messageFor: Record<BirthError, () => string> = {
		first_name_missing: () => m.error_first_name(),
		date_invalid: () => m.error_date_invalid(),
		date_future: () => m.error_date_future(),
		date_too_old: () => m.error_date_too_old(),
		time_invalid: () => m.error_time_invalid(),
		place_missing: () => m.error_place_missing()
	};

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

	function submit(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
	}
</script>

<svelte:head>
	<title>{m.create_title()}</title>
</svelte:head>

<main>
	<h1>{m.create_title()}</h1>
	<p>{m.create_intro()}</p>

	{#if restored}
		<p role="status">{m.draft_restored()}</p>
	{/if}

	<form onsubmit={submit} novalidate>
		<div class="field">
			<label for="firstName">{m.field_first_name()}</label>
			<input
				id="firstName"
				name="firstName"
				autocomplete="given-name"
				maxlength="60"
				bind:value={form.firstName}
				aria-invalid={shown.firstName ? 'true' : undefined}
				aria-describedby={shown.firstName ? 'firstName-error' : undefined}
			/>
			{#if shown.firstName}<p id="firstName-error" class="error">{messageFor[shown.firstName]()}</p>{/if}
		</div>

		<div class="field">
			<label for="dedication">{m.field_dedication()}</label>
			<input id="dedication" name="dedication" maxlength="200" bind:value={form.dedication} />
		</div>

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
			<label for="birthTime">{m.field_birth_time()}</label>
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
			{#if shown.birthTime}<p id="birthTime-error" class="error">{messageFor[shown.birthTime]()}</p>{/if}
		</div>

		<div class="field">
			<label for="birthPlace">{m.field_birth_place()}</label>
			<input
				id="birthPlace"
				name="birthPlace"
				autocomplete="off"
				maxlength="120"
				bind:value={form.birthPlace}
				aria-invalid={shown.birthPlace ? 'true' : undefined}
				aria-describedby={shown.birthPlace ? 'birthPlace-error' : undefined}
			/>
			{#if shown.birthPlace}<p id="birthPlace-error" class="error">{messageFor[shown.birthPlace]()}</p>{/if}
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

		<p class="privacy">{m.privacy_notice()}</p>

		<button type="submit">{m.continue_button()}</button>
	</form>

</main>

<style>
	.field {
		display: grid;
		gap: 0.25rem;
		margin-block: 1rem;
	}

	.inline {
		display: inline-flex;
		gap: 0.5rem;
		align-items: center;
	}

	.error {
		color: #9b1c1c;
	}

	.hint,
	.privacy {
		font-size: 0.9rem;
	}
</style>
