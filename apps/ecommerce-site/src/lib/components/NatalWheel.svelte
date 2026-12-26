<script lang="ts">
	import ZodiacSignMark from '#lib/components/ZodiacSignMark.svelte';
	import { SAMPLE_CHART, type Planet, type PlanetId } from '#lib/chart-sample.js';
	import { aspectsOf, normalize, polar, ROMAN, signKey } from '#lib/astro.js';
	import { signName } from '#lib/sign-names.js';

	// The natal wheel: 12 signs on the outer ring, 12 houses, planets and major aspects inside.
	// compact drops the planets, aspects, house numbers, ticks and angle labels, for thumbnails and covers.
	let {
		compact = false,
		activeHouse = 0,
		label
	}: { compact?: boolean; activeHouse?: number; label?: string } = $props();

	const C = 200;
	// Coordinates to 0.1 unit: the wheel is in the HTML of every home page, so fewer digits means fewer bytes.
	const round1 = (n: number) => Math.round(n * 10) / 10;
	const pol = (...args: Parameters<typeof polar>): [number, number] => {
		const [x, y] = polar(...args);
		return [round1(x), round1(y)];
	};
	const asc = SAMPLE_CHART.ascendant;
	const cusps = SAMPLE_CHART.cusps;
	const planets: readonly Planet[] = SAMPLE_CHART.planets;

	// Planets that sit within 10° of the previous one go on an inner track, so symbols do not overlap.
	function planetRadii(list: readonly Planet[]): Record<PlanetId, number> {
		const sorted = [...list].sort((a, b) => normalize(a.longitude) - normalize(b.longitude));
		const radii = {} as Record<PlanetId, number>;
		let previous: number | undefined;
		let inner = false;
		for (const planet of sorted) {
			const near = previous !== undefined && normalize(planet.longitude - previous) < 10;
			inner = near ? !inner : false;
			radii[planet.id] = inner ? 86 : 106;
			previous = normalize(planet.longitude);
		}
		return radii;
	}

	// Line from radius r1 to r2 along a longitude.
	function seg(longitude: number, r1: number, r2: number) {
		const [x1, y1] = pol(longitude, r1, asc, C, C);
		const [x2, y2] = pol(longitude, r2, asc, C, C);
		return { x1, y1, x2, y2 };
	}

	const radii = planetRadii(planets);

	const signBoundaries = Array.from({ length: 12 }, (_, i) => ({ key: i, ...seg(i * 30, 154, 186) }));
	const signMarks = Array.from({ length: 12 }, (_, i) => {
		const [x, y] = pol(i * 30 + 15, 176, asc, C, C);
		const [nx, ny] = pol(i * 30 + 15, 160, asc, C, C);
		// Three-letter name, as printed on the wheel: "Scorpion" becomes "SCO".
		const short = signName(signKey(i * 30 + 15)).slice(0, 3).toUpperCase();
		return { index: i, x, y, nx, ny, short };
	});

	// Ticks every 2°, longer every 10°, on the outer edge of the wheel.
	const ticks = Array.from({ length: 180 }, (_, i) => {
		const longitude = i * 2;
		const r2 = longitude % 10 === 0 ? 194 : 191;
		return { key: i, ...seg(longitude, 187, r2) };
	});

	// Cusps are drawn heavier for the Ascendant (I) and the Midheaven (X).
	const cuspLines = cusps.map((longitude, i) => ({ key: i, heavy: i === 0 || i === 9, ...seg(longitude, 18, 154) }));

	// Angles (ASC, DSC, MC, IC) run across the whole wheel, labelled outside it at their real longitude.
	const mc = cusps[9];
	const ic = cusps[3];
	const angles = [
		{ key: 'asc', label: 'ASC', longitude: asc },
		{ key: 'dsc', label: 'DSC', longitude: asc + 180 },
		{ key: 'mc', label: 'MC', longitude: mc },
		{ key: 'ic', label: 'IC', longitude: ic }
	].map((angle) => ({
		...angle,
		line: seg(angle.longitude, 18, 186),
		text: pol(angle.longitude, 203, asc, C, C)
	}));

	const houseLabels = cusps.map((start, i) => {
		const span = normalize(cusps[(i + 1) % 12] - start);
		const [x, y] = pol(start + span / 2, 139, asc, C, C);
		return { number: i + 1, numeral: ROMAN[i], x, y };
	});

	const aspectLines = aspectsOf(planets.map((p) => p.longitude)).map((aspect, i) => {
		const [x1, y1] = pol(planets[aspect.from].longitude, 72, asc, C, C);
		const [x2, y2] = pol(planets[aspect.to].longitude, 72, asc, C, C);
		const soft = aspect.kind === 'trine' || aspect.kind === 'sextile';
		return { key: i, x1, y1, x2, y2, soft, dashed: !soft };
	});

	const planetMarks = planets.map((planet) => {
		const [x, y] = pol(planet.longitude, radii[planet.id], asc, C, C);
		return { id: planet.id, symbol: planet.symbol, x, y };
	});

	// Centre sun: a small disc with eight rays.
	const sunRays = Array.from({ length: 8 }, (_, i) => seg(i * 45, 9, 15));
</script>

<svg class="wheel" viewBox="-14 -14 428 428" fill="none" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
	<!-- Rings -->
	<circle cx={C} cy={C} r="186" class="gold" stroke-width="1" />
	<circle cx={C} cy={C} r="154" class="gold" stroke-width="1" />
	<circle cx={C} cy={C} r="124" class="ink" stroke-width="0.75" />
	{#if !compact}<circle cx={C} cy={C} r="74" class="gold" stroke-width="0.75" stroke-dasharray="1 2" />{/if}
	<circle cx={C} cy={C} r="18" class="faint" stroke-width="0.75" />

	{#if !compact}
		<!-- Degree ticks on the outer edge -->
		{#each ticks as tick (tick.key)}
			<line x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2} class="gold" stroke-width="0.6" />
		{/each}
	{/if}

	<!-- Sign boundaries, glyphs and names -->
	{#each signBoundaries as s (s.key)}
		<line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} class="gold" stroke-width="0.75" />
	{/each}
	{#each signMarks as mark (mark.index)}
		<ZodiacSignMark index={mark.index} x={mark.x} y={mark.y} scale={0.58} gold={1.4} ink={0.8} />
		{#if !compact}
			<text
				x={mark.nx}
				y={mark.ny}
				text-anchor="middle"
				dominant-baseline="middle"
				font-family="JetBrains Mono, monospace"
				font-size="5.5"
				letter-spacing="0.4"
				class="muted">{mark.short}</text
			>
		{/if}
	{/each}

	<!-- House cusps -->
	{#each cuspLines as line (line.key)}
		<line
			x1={line.x1}
			y1={line.y1}
			x2={line.x2}
			y2={line.y2}
			class={line.heavy ? 'ink' : 'gold'}
			stroke-width={line.heavy ? 1.2 : 0.75}
		/>
	{/each}

	{#if !compact}
		<!-- Angles across the wheel, with their labels -->
		{#each angles as angle (angle.key)}
			<line x1={angle.line.x1} y1={angle.line.y1} x2={angle.line.x2} y2={angle.line.y2} class="ink" stroke-width="0.9" />
			<text
				x={angle.text[0]}
				y={angle.text[1]}
				text-anchor="middle"
				dominant-baseline="middle"
				font-family="JetBrains Mono, monospace"
				font-size="7"
				class="ink-fill">{angle.label}</text
			>
		{/each}

		<!-- House numbers -->
		{#each houseLabels as house (house.number)}
			<text
				x={house.x}
				y={house.y}
				text-anchor="middle"
				dominant-baseline="middle"
				font-family="JetBrains Mono, monospace"
				font-size={activeHouse === house.number ? 12 : 10}
				font-weight={activeHouse === house.number ? 600 : 400}
				class={activeHouse === house.number ? 'ink-fill' : 'muted'}>{house.numeral}</text
			>
		{/each}

		<!-- Aspects -->
		{#each aspectLines as line (line.key)}
			<line
				x1={line.x1}
				y1={line.y1}
				x2={line.x2}
				y2={line.y2}
				class={line.soft ? 'gold' : 'sage'}
				stroke-width="0.8"
				stroke-dasharray={line.dashed ? '3 2' : undefined}
			/>
		{/each}

		<!-- Centre sun -->
		<circle cx={C} cy={C} r="5" class="gold" stroke-width="0.8" />
		{#each sunRays as ray, i (i)}
			<line x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2} class="gold" stroke-width="0.7" />
		{/each}

		<!-- Planets -->
		{#each planetMarks as planet (planet.id)}
			<circle cx={planet.x} cy={planet.y} r="9.5" class="surface-fill ink" stroke-width="0.8" />
			<text
				x={planet.x}
				y={planet.y}
				text-anchor="middle"
				dominant-baseline="central"
				font-family="'Noto Sans Symbols 2', 'Apple Symbols', 'Segoe UI Symbol', sans-serif"
				font-size="12"
				class="ink-fill">{planet.symbol}</text
			>
		{/each}
	{/if}
</svg>

<style>
	/* Stroke and fill colours as classes: one rule instead of an inline style on each of ~400 elements. */
	.gold { stroke: var(--color-gold); }
	.ink { stroke: var(--color-on-surface); }
	.faint { stroke: var(--color-outline-variant); }
	.sage { stroke: var(--color-sage); }
	.muted { fill: var(--color-on-surface-variant); }
	.ink-fill { fill: var(--color-on-surface); }
	.surface-fill { fill: var(--color-surface); }
	.wheel {
		display: block;
		width: 100%;
		height: auto;
		color: var(--color-on-surface);
	}
</style>
