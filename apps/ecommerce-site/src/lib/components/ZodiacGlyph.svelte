<script lang="ts">
	import ZodiacSignMark from '#lib/components/ZodiacSignMark.svelte';
	import { MEDALLION_TICKS } from '#lib/zodiac.js';

	// A sign in a gilded medallion. Pass a label when the sign carries meaning on its own.
	let { index, label }: { index: number; label?: string } = $props();
</script>

<svg class="medallion" viewBox="0 0 48 48" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
	<circle cx="24" cy="24" r="23" style:fill="var(--color-surface-container)" style:stroke="var(--color-gold)" stroke-width="0.7" />
	<circle cx="24" cy="24" r="20" style:fill="var(--color-surface)" style:stroke="var(--color-gold)" stroke-width="0.35" />
	<path d={MEDALLION_TICKS} style:stroke="var(--color-gold)" stroke-width="0.4" />
	<ZodiacSignMark {index} x={24} y={24} scale={0.8} gold={2.4} ink={1.1} />
</svg>

<style>
	.medallion {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
