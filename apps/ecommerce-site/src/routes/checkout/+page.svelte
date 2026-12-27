<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { cart, total } from '#lib/cart.svelte.js';
	import { formatEuro } from '#lib/editions.js';
	import { loadDraft } from '#lib/draft.js';
	import type { BirthInput } from '#lib/birth-data.js';
	import BookCover from '#lib/components/BookCover.svelte';

	let draft = $state<Partial<BirthInput>>({});
	onMount(() => {
		draft = loadDraft(localStorage) ?? {};
	});

	// Birth details as printed on the book: name, date, time, town.
	const details = $derived.by(() => {
		const date = draft.birthDate ? new Date(`${draft.birthDate}T00:00:00`) : undefined;
		const day =
			date && !Number.isNaN(date.getTime()) ? new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(date) : '';
		const time = draft.timeUnknown ? '' : (draft.birthTime ?? '');
		const place = draft.birthPlace?.split(',')[0]?.trim() ?? '';
		return [draft.firstName, day, time, place].filter(Boolean).join(' · ');
	});

	type Pay = 'card' | 'apple' | 'paypal';
	let pay = $state<Pay>('card');
	const payments: { id: Pay; label: () => string }[] = [
		{ id: 'card', label: () => m.checkout_pay_card() },
		{ id: 'apple', label: () => m.checkout_pay_apple() },
		{ id: 'paypal', label: () => m.checkout_pay_paypal() }
	];

	const amount = $derived(formatEuro(total(), getLocale(), 2));
	const subtotal = $derived(formatEuro(cart.quantity * cart.unitPrice, getLocale(), 2));

	// shortcut: no payment provider is connected yet. Submitting does nothing, so no card data leaves the page.
	function submit(event: SubmitEvent) {
		event.preventDefault();
	}
</script>

<Seo title={m.checkout_title()} description={m.checkout_secure()} />

<!-- shortcut: localized URLs are not route IDs, so resolve() cannot type them; switch when paths.base is set -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container page">
	<p class="secure"><span class="lock" aria-hidden="true"></span>{m.checkout_secure()}</p>

	<div class="layout">
		<form class="form" novalidate onsubmit={submit}>
			<section class="block">
				<div class="block-head">
					<h1>{m.checkout_section_contact()}</h1>
					<span class="hint">{m.checkout_guest()}</span>
				</div>
				<div class="field">
					<label for="email">{m.checkout_email()}</label>
					<input id="email" type="email" autocomplete="email" placeholder={m.checkout_email_placeholder()} aria-describedby="email-hint" required />
					<p id="email-hint" class="hint">{m.checkout_email_hint()}</p>
				</div>
			</section>

			<section class="block">
				<h2>{m.checkout_section_address()}</h2>
				<div class="pair">
					<div class="field">
						<label for="first">{m.checkout_first_name()}</label>
						<input id="first" autocomplete="given-name" />
					</div>
					<div class="field">
						<label for="last">{m.checkout_last_name()}</label>
						<input id="last" autocomplete="family-name" />
					</div>
				</div>
				<div class="field">
					<label for="street">{m.checkout_address()}</label>
					<input id="street" autocomplete="street-address" placeholder={m.checkout_address_placeholder()} />
				</div>
				<div class="trio">
					<div class="field">
						<label for="postcode">{m.checkout_postcode()}</label>
						<input id="postcode" class="mono" autocomplete="postal-code" placeholder="75004" />
					</div>
					<div class="field city">
						<label for="city">{m.checkout_city()}</label>
						<input id="city" autocomplete="address-level2" placeholder="Paris" />
					</div>
				</div>
			</section>

			<section class="block">
				<h2>{m.checkout_section_payment()}</h2>
				<div class="pay-tabs" role="tablist" aria-label={m.checkout_section_payment()}>
					{#each payments as option (option.id)}
						<button type="button" role="tab" aria-selected={pay === option.id} class={{ active: pay === option.id }} onclick={() => (pay = option.id)}>
							{option.label()}
						</button>
					{/each}
				</div>

				{#if pay === 'card'}
					<div class="card-fields">
						<div class="field">
							<label for="card-number">{m.checkout_card_number()}</label>
							<input id="card-number" class="mono" inputmode="numeric" autocomplete="cc-number" placeholder="4242 •••• •••• 4242" />
						</div>
						<div class="pair">
							<div class="field">
								<label for="card-exp">{m.checkout_expiry()}</label>
								<input id="card-exp" class="mono" autocomplete="cc-exp" placeholder={m.checkout_expiry_placeholder()} />
							</div>
							<div class="field">
								<label for="card-cvc">{m.checkout_cvc()}</label>
								<input id="card-cvc" class="mono" inputmode="numeric" autocomplete="cc-csc" placeholder="123" />
							</div>
						</div>
					</div>
				{/if}
			</section>

			<label class="confirm">
				<input type="checkbox" required />
				<span>
					<span class="label-strong">{m.checkout_confirm()}</span>
					<span class="mono hint">{details}</span>
				</span>
			</label>

			<button class="button wide" type="submit">{m.checkout_submit({ price: amount })}</button>
		</form>

		<aside class="summary card" aria-labelledby="summary-heading">
			<div class="block-head">
				<h2 id="summary-heading">{m.checkout_summary()}</h2>
				<a class="text-link" href={localizeHref('/natal-chart-book-gift')}>{m.checkout_edit()}</a>
			</div>

			<div class="item">
				<div class="thumb"><BookCover name={draft.firstName?.trim() || m.cart_book_name_fallback()} compact /></div>
				<div class="item-main">
					<div class="row">
						<span>{m.product_title()}</span>
						<span class="mono">{formatEuro(cart.unitPrice, getLocale(), 2)}</span>
					</div>
					<span class="hint">{m.checkout_item_spec()}</span>
				</div>
			</div>

			<div class="totals">
				<div class="row hint"><span>{m.checkout_subtotal()}</span><span class="mono">{subtotal}</span></div>
				<div class="row hint"><span>{m.checkout_shipping()}</span><span>{m.checkout_free()}</span></div>
				<div class="row grand">
					<span>{m.checkout_total()}</span>
					<span class="total">{amount}</span>
				</div>
			</div>

			<p class="hint trust">{m.checkout_trust()}</p>
		</aside>
	</div>
</main>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.page {
		display: grid;
		gap: var(--space-xl);
		padding-block: var(--space-2xl);
	}

	.secure {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.6px;
		text-transform: uppercase;
	}

	.lock {
		width: 8px;
		height: 8px;
		border-radius: 999px;
		background: var(--color-sage);
	}

	.layout {
		display: grid;
		gap: var(--space-xl);
		align-items: start;
	}

	.form {
		display: grid;
		gap: var(--space-xl);
	}

	.block {
		display: grid;
		gap: var(--space-md);
		padding-bottom: var(--space-lg);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.block-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-sm);
	}

	h1 {
		font-size: 26px;
	}

	h2 {
		font-size: 26px;
	}

	.pair {
		display: grid;
		gap: 0 var(--space-md);
	}

	.trio {
		display: grid;
		gap: 0 var(--space-md);
	}

	.pay-tabs {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-sm);
	}

	.pay-tabs button {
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

	.pay-tabs button.active {
		color: var(--color-on-surface);
		background: var(--color-surface-container);
		border-color: var(--color-primary);
	}

	.card-fields {
		display: grid;
		gap: var(--space-sm);
	}

	.confirm {
		display: flex;
		align-items: flex-start;
		gap: var(--space-md);
		padding: var(--space-md);
		background: var(--color-surface-container);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
		cursor: pointer;
	}

	.confirm input {
		margin-top: 3px;
	}

	.confirm > span {
		display: grid;
		gap: var(--space-xs);
	}

	.label-strong {
		font-size: 13px;
		font-weight: 500;
	}

	.wide {
		width: 100%;
	}

	.summary {
		display: grid;
		gap: var(--space-lg);
	}

	.summary h2 {
		font-size: 22px;
	}

	.text-link {
		font-size: 12px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.item {
		display: flex;
		gap: var(--space-md);
		padding-bottom: var(--space-md);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.thumb {
		width: 80px;
		flex: none;
	}

	.item-main {
		display: grid;
		gap: var(--space-xs);
		align-content: start;
	}

	.row {
		display: flex;
		justify-content: space-between;
		gap: var(--space-md);
		font-size: 14px;
	}

	.totals {
		display: grid;
		gap: var(--space-sm);
	}

	.grand {
		padding-top: var(--space-sm);
		border-top: 1px solid var(--color-outline-variant);
		font-size: 16px;
		font-weight: 500;
	}

	.total {
		font-family: var(--font-display);
		font-size: 26px;
		font-variant-numeric: tabular-nums;
	}

	.trust {
		text-align: left;
	}


	@media (min-width: 900px) {
		.layout {
			grid-template-columns: 1.4fr 1fr;
		}

		.summary {
			position: sticky;
			top: 96px;
		}

		.pair {
			grid-template-columns: 1fr 1fr;
		}

		.trio {
			grid-template-columns: 1fr 2fr;
		}
	}
</style>
