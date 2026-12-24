<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import NatalWheel from '#lib/components/NatalWheel.svelte';

	// The linen cover of the book with the first name and the wheel. compact is the cart thumbnail.
	let { name, meta = '', compact = false }: { name: string; meta?: string; compact?: boolean } = $props();
</script>

<figure class={['cover', { compact }]}>
	<span class="spine" aria-hidden="true"></span>
	{#if !compact}<span class="kicker">{m.cover_kicker()}</span>{/if}
	<span class="name">{name}</span>
	<div class="wheel"><NatalWheel compact /></div>
	{#if !compact}
		<figcaption class="foot">
			<span class="mono">{meta}</span>
			<span class="publisher">{m.site_title()}</span>
		</figcaption>
	{/if}
</figure>

<style>
	.cover {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm);
		width: 100%;
		max-width: 320px;
		aspect-ratio: 3 / 4;
		margin: 0;
		padding: var(--space-lg) var(--space-lg) var(--space-md);
		background: var(--color-surface);
		border: 1px solid var(--color-outline-variant);
		border-radius: var(--radius-sm);
		text-align: center;
	}

	.spine {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 12px;
		width: 1px;
		background: var(--color-outline-variant);
	}

	.kicker,
	.publisher {
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		color: var(--color-on-surface-variant);
	}

	.name {
		font-family: var(--font-display);
		font-size: 30px;
		line-height: 34px;
		font-style: italic;
		overflow-wrap: anywhere;
	}

	.wheel {
		width: 62%;
	}

	.compact {
		max-width: 80px;
		padding: var(--space-xs) var(--space-xs) var(--space-xs);
		gap: 2px;
	}

	.compact .name {
		font-size: 13px;
		line-height: 15px;
	}

	.compact .wheel {
		width: 80%;
	}

	.foot {
		display: grid;
		gap: var(--space-xs);
		width: 100%;
		padding-top: var(--space-sm);
		border-top: 1px solid var(--color-outline-variant);
		font-size: 12px;
	}
</style>
