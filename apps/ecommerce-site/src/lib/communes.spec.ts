import { describe, expect, it } from 'vitest';
import { formatCoordinates, normalizeName } from '#lib/communes.js';

describe('normalizeName', () => {
	it('ignores case, accents, hyphens and spaces', () => {
		expect(normalizeName('Saint-Étienne')).toBe(normalizeName('saint etienne'));
		expect(normalizeName('Joué-lès-Tours')).toBe('joue les tours');
	});
});

describe('formatCoordinates', () => {
	it('writes degrees, minutes and seconds with the hemisphere letters', () => {
		expect(formatCoordinates(48.5, -4.5)).toBe(`48°30'00" N · 4°30'00" W`);
	});

	it('never prints 60 seconds', () => {
		expect(formatCoordinates(47.99999999, 0)).toBe(`48°00'00" N · 0°00'00" E`);
	});
});
