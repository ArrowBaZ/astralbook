<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';
	import { cart, itemCount, PDF_PRICE, total } from '#lib/cart.svelte.js';
	import { loadDraft } from '#lib/draft.js';
	import { formatEuro } from '#lib/editions.js';
	import type { BirthInput } from '#lib/birth-data.js';
	import BookCover from '#lib/components/BookCover.svelte';

	// Slide-over cart. Opened from the header bag; the birth recap comes from the saved draft.
	let draft = $state<Partial<BirthInput> | undefined>(undefined);

	$effect(() => {
		if (cart.open) draft = loadDraft(localStorage);
	});

	const recap = $derived.by(() => {
		if (!draft) return '';
		const date = draft.birthDate ? formatDate(draft.birthDate) : '';
		const time = draft.timeUnknown ? m.field_time_unknown() : (draft.birthTime ?? '');
		return [draft.firstName, date, time, draft.birthPlace?.split(',')[0]].filter(Boolean).join(' · ');
	});

	function formatDate(iso: string): string {
		const date = new Date(`${iso}T00:00:00`);
		if (Number.isNaN(date.getTime())) return iso;
		return new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
	}

	function close() {
		cart.open = false;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && cart.open) close();
	}

	function remove() {
		cart.quantity = 0;
		cart.pdf = false;
	}
</script>

<svelte:window onkeydown={onKeydown} />

{#if cart.open}
	<button type="button" class="scrim" aria-label={m.cart_close()} onclick={close}></button>

	<aside class="drawer" aria-labelledby="cart-title">
		<header class="drawer-head">
			<div class="title-row">
				<h2 id="cart-title">{m.cart_title()}</h2>
				<span class="mono count">{itemCount() === 1 ? m.cart_count_one() : m.cart_count_other({ count: itemCount() })}</span>
			</div>
			<button type="button" class="icon" aria-label={m.cart_close()} onclick={close}>×</button>
		</header>

		<div class="drawer-body">
			{#if cart.quantity > 0}
				<article class="line">
					<BookCover name={draft?.firstName || m.cart_book_name_fallback()} compact />
					<div class="line-main">
						<div class="row">
							<h3>{m.product_title()}</h3>
							<span class="mono">{formatEuro(cart.unitPrice, getLocale())}</span>
						</div>
						<p class="hint">{m.cart_book_spec()}</p>
						<p class="recap mono">{recap}</p>
						<div class="row">
							<div class="qty">
								<button type="button" aria-label={m.cart_qty_less()} disabled={cart.quantity <= 1} onclick={() => (cart.quantity -= 1)}>−</button>
								<span class="mono" aria-live="polite">{cart.quantity}</span>
								<button type="button" aria-label={m.cart_qty_more()} onclick={() => (cart.quantity += 1)}>+</button>
							</div>
							<button type="button" class="link" onclick={remove}>{m.cart_remove()}</button>
						</div>
					</div>
				</article>
			{:else}
				<p class="hint">{m.cart_empty()}</p>
			{/if}

			<section class="upsell" aria-label={m.cart_upsell_label()}>
				<div class="upsell-text">
					<span class="kicker">{m.cart_upsell_kicker()} <span class="mono">+{formatEuro(PDF_PRICE, getLocale())}</span></span>
					<h4>{m.cart_upsell_title()}</h4>
					<p class="hint">{m.cart_upsell_text()}</p>
				</div>
				<button type="button" class="pill" aria-pressed={cart.pdf} onclick={() => (cart.pdf = !cart.pdf)}>
					{cart.pdf ? m.cart_upsell_added() : m.cart_upsell_add()}
				</button>
			</section>

			<p class="hint trust">{m.cart_delivery_note()}</p>
		</div>

		<footer class="drawer-foot">
			<div class="totals">
				<div class="row">
					<span class="hint">{m.cart_delivery_label()}</span>
					<span>{m.cart_delivery_free()}</span>
				</div>
				<div class="row subtotal">
					<span>{m.cart_subtotal()}</span>
					<span class="mono total">{formatEuro(total(), getLocale(), 2)}</span>
				</div>
			</div>

			<!-- shortcut: the checkout page does not take a payment yet, see checkout/+page.svelte -->
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a class={['button wide', { disabled: cart.quantity === 0 }]} href={localizeHref('/checkout')} aria-disabled={cart.quantity === 0} onclick={close}>
				{m.cart_checkout({ price: formatEuro(total(), getLocale(), 2) })}
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
			<button type="button" class="link center" onclick={close}>{m.cart_continue()}</button>
		</footer>
	</aside>
{/if}

<style>
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: rgb(35 35 33 / 0.3);
		border: 0;
		cursor: default;
	}

	.drawer {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 41;
		display: flex;
		flex-direction: column;
		width: min(100%, 448px);
		background: var(--color-surface);
		border-left: 1px solid var(--color-outline-variant);
		animation: slide-in 280ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	@keyframes slide-in {
		from {
			transform: translateX(24px);
			opacity: 0;
		}
	}

	.drawer-head,
	.drawer-foot {
		padding: var(--space-lg);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.drawer-foot {
		display: grid;
		gap: var(--space-md);
		border-top: 1px solid var(--color-outline-variant);
		border-bottom: 0;
	}

	.drawer-head,
	.title-row,
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
	}

	.title-row {
		justify-content: flex-start;
		gap: var(--space-sm);
	}

	h2 {
		font-size: 26px;
	}

	.count {
		color: var(--color-on-surface-variant);
	}

	.drawer-body {
		flex: 1;
		display: grid;
		align-content: start;
		gap: var(--space-lg);
		padding: var(--space-lg);
		overflow-y: auto;
	}

	.line {
		display: flex;
		gap: var(--space-md);
		padding-bottom: var(--space-lg);
		border-bottom: 1px solid var(--color-outline-variant);
	}

	.line-main {
		flex: 1;
		display: grid;
		gap: var(--space-xs);
		align-content: start;
	}

	h3 {
		font-family: var(--font-body);
		font-size: 16px;
		font-weight: 500;
		line-height: 24px;
	}

	.recap {
		font-size: 12px;
		color: var(--color-on-surface-variant);
		padding: var(--space-xs) var(--space-sm);
		background: var(--color-surface-container);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
	}

	.qty {
		display: inline-flex;
		align-items: center;
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
	}

	.qty button,
	.icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		font: inherit;
		color: var(--color-on-surface);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
		cursor: pointer;
	}

	.qty button {
		border: 0;
	}

	.qty span {
		min-width: 32px;
		text-align: center;
	}

	.qty button:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.link {
		font: inherit;
		font-size: 13px;
		color: var(--color-on-surface-variant);
		background: none;
		border: 0;
		padding: 0;
		text-decoration: underline;
		text-underline-offset: 4px;
		cursor: pointer;
	}

	.link:hover {
		color: var(--color-on-surface);
	}

	.center {
		justify-self: center;
	}

	.upsell {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		padding: var(--space-md);
		background: var(--color-surface-container);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
	}

	.upsell-text {
		display: grid;
		gap: var(--space-xs);
	}

	.upsell h4 {
		font-family: var(--font-body);
		font-size: 14px;
		font-weight: 500;
	}


	.pill {
		flex: none;
		font: inherit;
		font-size: 12px;
		font-weight: 500;
		padding: var(--space-xs) var(--space-md);
		color: var(--color-on-surface);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius);
		cursor: pointer;
	}

	.pill[aria-pressed='true'] {
		color: var(--color-on-primary);
		background: var(--color-primary);
		border-color: var(--color-primary);
	}

	.trust {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
	}

	.totals {
		display: grid;
		gap: var(--space-xs);
	}

	.subtotal {
		padding-top: var(--space-xs);
		border-top: 1px solid var(--color-outline-variant);
		font-family: var(--font-display);
		font-size: 22px;
	}

	.subtotal .total {
		font-family: var(--font-mono);
		font-size: 16px;
	}

	.wide {
		width: 100%;
	}

	.disabled {
		opacity: 0.5;
		pointer-events: none;
	}

</style>
