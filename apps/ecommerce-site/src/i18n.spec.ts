import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { EU_LOCALES } from '#lib/locale-data.js';

const root = fileURLToPath(new URL('..', import.meta.url));

function catalogue(locale: string): Record<string, unknown> {
	return JSON.parse(readFileSync(`${root}/messages/${locale}.json`, 'utf8')) as Record<string, unknown>;
}

function messageKeys(locale: string): string[] {
	return Object.keys(catalogue(locale))
		.filter((key) => !key.startsWith('$'))
		.sort();
}

describe('message catalogues', () => {
	it('has one catalogue per EU locale', () => {
		for (const locale of EU_LOCALES) {
			expect(() => catalogue(locale), locale).not.toThrow();
		}
	});

	it('every locale defines exactly the same keys as English', () => {
		const expected = messageKeys('en');
		for (const locale of EU_LOCALES) {
			expect(messageKeys(locale), locale).toEqual(expected);
		}
	});

	it('every value is a non-empty string', () => {
		for (const locale of EU_LOCALES) {
			for (const [key, value] of Object.entries(catalogue(locale))) {
				if (key.startsWith('$')) continue;
				expect(typeof value === 'string' && value.trim().length > 0, `${locale}.${key}`).toBe(true);
			}
		}
	});

	it('Paraglide project settings list the same locales, base first', () => {
		const settings = JSON.parse(readFileSync(`${root}project.inlang/settings.json`, 'utf8')) as {
			baseLocale: string;
			locales: string[];
		};
		expect(settings.baseLocale).toBe('en');
		expect([...settings.locales].sort()).toEqual([...EU_LOCALES].sort());
	});
});
