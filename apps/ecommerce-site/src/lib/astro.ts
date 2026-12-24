// Pure chart geometry: longitudes in degrees on the tropical zodiac (0 = 0° Aries), counter-clockwise.
import { ZODIAC_SIGNS, type SignKey } from './zodiac.js';

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'] as const;

export function normalize(longitude: number): number {
	return ((longitude % 360) + 360) % 360;
}

export function signIndex(longitude: number): number {
	return Math.floor(normalize(longitude) / 30);
}

export function signKey(longitude: number): SignKey {
	return ZODIAC_SIGNS[signIndex(longitude)].key;
}

// Degree within the sign, as in the mock: 21°04'.
export function formatDegree(longitude: number): string {
	const within = normalize(longitude) % 30;
	const degrees = Math.floor(within);
	const minutes = Math.floor((within - degrees) * 60);
	return `${String(degrees).padStart(2, '0')}°${String(minutes).padStart(2, '0')}'`;
}

// House 1..12 for a longitude, given the 12 cusps in order (cusps[0] is the Ascendant).
export function houseOf(longitude: number, cusps: readonly number[]): number {
	const x = normalize(longitude);
	for (let i = 0; i < 12; i++) {
		const span = normalize(cusps[(i + 1) % 12] - cusps[i]);
		if (normalize(x - cusps[i]) < span) return i + 1;
	}
	return 12;
}

// Screen point for a longitude at radius r. The Ascendant sits on the left, as on the mock.
export function polar(longitude: number, radius: number, ascendant: number, cx = 200, cy = 200): [number, number] {
	const angle = Math.PI - (normalize(longitude - ascendant) * Math.PI) / 180;
	return [cx + radius * Math.cos(angle), cy - radius * Math.sin(angle)];
}

export type AspectKind = 'trine' | 'sextile' | 'square' | 'opposition';

export interface Aspect {
	from: number;
	to: number;
	kind: AspectKind;
}

const ASPECTS: readonly { kind: AspectKind; angle: number }[] = [
	{ kind: 'opposition', angle: 180 },
	{ kind: 'trine', angle: 120 },
	{ kind: 'square', angle: 90 },
	{ kind: 'sextile', angle: 60 }
];

// Major aspects between every pair of bodies, within a 4° orb.
export function aspectsOf(longitudes: readonly number[], orb = 4): Aspect[] {
	const found: Aspect[] = [];
	for (let i = 0; i < longitudes.length; i++) {
		for (let j = i + 1; j < longitudes.length; j++) {
			const separation = Math.abs(normalize(longitudes[i] - longitudes[j]));
			const distance = Math.min(separation, 360 - separation);
			const match = ASPECTS.find((a) => Math.abs(distance - a.angle) <= orb);
			if (match) found.push({ from: i, to: j, kind: match.kind });
		}
	}
	return found;
}
