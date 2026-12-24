// Zodiac sign pictograms on a 48-unit grid (centre 24, 24). Plain SVG path data, no emoji.
// Each path is drawn twice by ZodiacSignMark: a wide gold stroke underneath and a fine charcoal stroke on top,
// which gives the engraved, gilded look of the Stitch mock.

export type SignKey =
	| 'aries'
	| 'taurus'
	| 'gemini'
	| 'cancer'
	| 'leo'
	| 'virgo'
	| 'libra'
	| 'scorpio'
	| 'sagittarius'
	| 'capricorn'
	| 'aquarius'
	| 'pisces';

export interface ZodiacSign {
	key: SignKey;
	glyph: readonly string[];
}

// A circle of radius r centred on (x, y), as path data.
function circle(x: number, y: number, r: number): string {
	return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

// Lion mane: a ring of scallops around the head.
function mane(cx: number, cy: number, r: number, count: number): string[] {
	const point = (t: number, radius: number) => `${(cx + radius * Math.cos(t)).toFixed(2)} ${(cy + radius * Math.sin(t)).toFixed(2)}`;
	return Array.from({ length: count }, (_, i) => {
		const a = (i / count) * Math.PI * 2;
		const b = ((i + 1) / count) * Math.PI * 2;
		const mid = (a + b) / 2;
		return `M${point(a, r)} Q${point(mid, r + 4)} ${point(b, r)}`;
	});
}

// One sign per entry, in zodiac order starting at Aries (0° of the tropical zodiac).
export const ZODIAC_SIGNS: readonly ZodiacSign[] = [
	{
		key: 'aries',
		glyph: [
			'M17 35 C17 28 20 24 24 24 C28 24 31 28 31 35',
			'M24 24 C24 18 15 16 13 10 C11 4 18 2 20 7 C21.5 11 19 14 16.5 14.5',
			'M24 24 C24 18 33 16 35 10 C37 4 30 2 28 7 C26.5 11 29 14 31.5 14.5',
			'M20 30 Q24 33 28 30'
		]
	},
	{
		key: 'taurus',
		glyph: ['M7 11 C11 22 17 26 24 26 C31 26 37 22 41 11', circle(24, 32, 8.5), 'M21 33 Q24 35 27 33']
	},
	{
		key: 'gemini',
		glyph: ['M14 38 H34', 'M19 38 V16', 'M29 38 V16', 'M14 16 H34', circle(19, 10, 4), circle(29, 10, 4), 'M19 40 V42 M29 40 V42', 'M16 42 H22 M26 42 H32']
	},
	{
		key: 'cancer',
		glyph: [
			'M12 27 C12 20 36 20 36 27 C36 33 30 35 24 35 C18 35 12 33 12 27 Z',
			'M14 33 L8 37',
			'M17 35 L14 41',
			'M31 35 L34 41',
			'M34 33 L40 37',
			'M12 27 C8 25 4 22 6 17 C8 14 11 16 10 19',
			'M36 27 C40 25 44 22 42 17 C40 14 37 16 38 19',
			'M20 25 L20 29 M28 25 L28 29'
		]
	},
	{
		key: 'leo',
		glyph: [circle(19, 21, 6), ...mane(19, 21, 9.5, 14), 'M27 26 C33 30 37 33 37 39 C37 42 34 42 34 39', 'M34 39 q-2 3 -4 1']
	},
	{
		key: 'virgo',
		glyph: [
			'M9 12 V36',
			'M9 22 C9 17 17 17 17 22 V36',
			'M17 22 C17 17 25 17 25 22 V36',
			'M25 22 C25 17 33 17 33 22 V32 C33 40 41 40 41 33',
			'M30 12 H38',
			'M34 12 V6'
		]
	},
	{
		key: 'libra',
		glyph: [
			'M9 20 H39',
			'M24 20 V13',
			circle(24, 11, 2.2),
			'M9 20 V28',
			'M15 20 V28',
			'M33 20 V28',
			'M39 20 V28',
			'M8 28 H16 C16 33 14 34 12 34 C10 34 8 33 8 28 Z',
			'M32 28 H40 C40 33 38 34 36 34 C34 34 32 33 32 28 Z',
			'M14 39 H34',
			'M20 39 V41 M28 39 V41'
		]
	},
	{
		key: 'scorpio',
		glyph: [
			'M8 12 V34',
			'M8 22 C8 17 16 17 16 22 V34',
			'M16 22 C16 17 24 17 24 22 V34',
			'M24 22 C24 17 32 17 32 22 V30 C32 40 40 40 40 33',
			'M35 40 C44 40 45 30 42 26 M39 26 L42 22 L45 26',
			'M36 36 L40 33'
		]
	},
	{
		key: 'sagittarius',
		glyph: ['M10 38 L38 10', 'M38 10 H27', 'M38 10 V21', 'M16 26 L22 32', 'M7 41 L12 36', 'M7 41 L5 37 M7 41 L11 43', 'M10 33 L15 38']
	},
	{
		key: 'capricorn',
		glyph: [
			'M8 14 C12 24 14 34 20 34 C26 34 24 20 30 20 C34 20 34 28 38 30 C41 31 42 26 41 22',
			'M30 16 C32 12 36 11 38 12',
			'M40 26 C42 29 40 33 37 35'
		]
	},
	{
		key: 'aquarius',
		glyph: [
			'M6 18 L12 14 L18 18 L24 14 L30 18 L36 14 L42 18',
			'M6 30 L12 26 L18 30 L24 26 L30 30 L36 26 L42 30',
			'M14 33 C11 37 11 41 14 41 C17 41 17 37 14 33 Z',
			'M24 33 C21 37 21 41 24 41 C27 41 27 37 24 33 Z',
			'M34 33 C31 37 31 41 34 41 C37 41 37 37 34 33 Z'
		]
	},
	{
		key: 'pisces',
		glyph: ['M14 8 C22 16 22 32 14 40', 'M34 8 C26 16 26 32 34 40', 'M8 24 H40', 'M19 20 q2 -1 3 0', 'M29 28 q-2 1 -3 0']
	}
];

// Tick marks around the outer ring of a medallion: every 10°, longer every 30°.
export const MEDALLION_TICKS: string = Array.from({ length: 36 }, (_, i) => {
	const a = (i / 36) * Math.PI * 2;
	const outer = 21.4;
	const inner = i % 3 === 0 ? 19.4 : 20.2;
	const p = (r: number) => `${(24 + r * Math.cos(a)).toFixed(2)} ${(24 + r * Math.sin(a)).toFixed(2)}`;
	return `M${p(outer)}L${p(inner)}`;
}).join('');
