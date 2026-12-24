<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';

	// Three-step progress tabs. Pass onselect to let the visitor jump between steps.
	let {
		labels,
		current,
		onselect
	}: { labels: { title: string; hint: string }[]; current: number; onselect?: (index: number) => void } = $props();
</script>

<nav class="stepper" aria-label={m.stepper_label()}>
	<ol>
		{#each labels as step, index (index)}
			<li>
				<button
					type="button"
					class={{ active: index === current }}
					aria-current={index === current ? 'step' : undefined}
					disabled={!onselect}
					onclick={() => onselect?.(index)}
				>
					<span class="mono">{index + 1}/{labels.length}</span>
					<span class="title">{step.title}</span>
					<span class="hint">{step.hint}</span>
				</button>
			</li>
		{/each}
	</ol>
</nav>

<style>
	ol {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	button {
		display: grid;
		gap: 2px;
		width: 100%;
		padding: 0 0 var(--space-md);
		font: inherit;
		text-align: left;
		color: var(--color-on-surface-variant);
		background: none;
		border: 0;
		border-bottom: 1px solid var(--color-outline-variant);
		cursor: pointer;
	}

	button:disabled {
		cursor: default;
	}

	button.active {
		color: var(--color-on-surface);
		border-bottom: 2px solid var(--color-on-surface);
	}

	.mono {
		font-size: 12px;
	}

	.title {
		font-size: 14px;
		font-weight: 500;
		letter-spacing: 0.3px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.hint {
		font-size: 13px;
		line-height: 19px;
	}

	@media (max-width: 519px) {
		.hint {
			display: none;
		}
	}
</style>
