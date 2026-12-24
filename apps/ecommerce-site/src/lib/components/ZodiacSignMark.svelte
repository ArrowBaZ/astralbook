<script lang="ts">
	import { ZODIAC_SIGNS } from '#lib/zodiac.js';

	// Draws one sign centred on (x, y). Stroke widths are given in the outer coordinate system.
	let {
		index,
		x,
		y,
		scale = 1,
		gold = 2.4,
		ink = 1.1
	}: { index: number; x: number; y: number; scale?: number; gold?: number; ink?: number } = $props();

	const glyph = $derived(ZODIAC_SIGNS[index].glyph);
	const transform = $derived(`translate(${x} ${y}) scale(${scale}) translate(-24 -24)`);
</script>

<g {transform} aria-hidden="true">
	<g fill="none" style:stroke="var(--color-gold)" stroke-width={gold / scale} stroke-linecap="round" stroke-linejoin="round" opacity="0.55">
		{#each glyph as d, i (i)}<path {d} />{/each}
	</g>
	<g fill="none" style:stroke="var(--color-on-surface)" stroke-width={ink / scale} stroke-linecap="round" stroke-linejoin="round">
		{#each glyph as d, i (i)}<path {d} />{/each}
	</g>
</g>
