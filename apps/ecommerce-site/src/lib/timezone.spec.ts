import { describe, expect, it } from 'vitest';
import { parisUtcLabel } from '#lib/timezone.js';

describe('parisUtcLabel', () => {
	it('is UTC+1 in winter and UTC+2 in summer time', () => {
		expect(parisUtcLabel('1990-01-15', '14:30', false)).toBe('UTC+1');
		expect(parisUtcLabel('1990-07-15', '14:30', false)).toBe('UTC+2');
	});

	it('uses noon when the time is unknown', () => {
		expect(parisUtcLabel('2026-10-24', '', true)).toBe('UTC+2');
		expect(parisUtcLabel('2026-10-25', '', true)).toBe('UTC+1');
	});

	it('is empty while the date or time is incomplete', () => {
		expect(parisUtcLabel('', '14:30', false)).toBe('');
		expect(parisUtcLabel('1990-07-15', '', false)).toBe('');
	});
});
