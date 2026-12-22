import { describe, expect, it } from 'vitest';
import {
	EU_LOCALES,
	NATIVE_NAMES,
	isLocale,
	localePrefixOf,
	localizePath,
	pickLocale,
	stripLocalePrefix
} from '#lib/locale-data.js';

describe('EU locale list', () => {
	it('contains the 24 official EU languages, once each', () => {
		expect(EU_LOCALES).toHaveLength(24);
		expect(new Set(EU_LOCALES).size).toBe(24);
	});

	it('has a native name for every locale', () => {
		for (const code of EU_LOCALES) {
			expect(NATIVE_NAMES[code].length, code).toBeGreaterThan(0);
		}
	});

	it('rejects codes outside the list', () => {
		expect(isLocale('no')).toBe(false);
		expect(isLocale('fr')).toBe(true);
	});
});

describe('pickLocale (Accept-Language)', () => {
	it('uses the language of a regional tag', () => {
		expect(pickLocale('fr-BE,fr;q=0.9,en;q=0.8')).toBe('fr');
	});

	it('honours q-values over order', () => {
		expect(pickLocale('de;q=0.2,it;q=0.9')).toBe('it');
	});

	it('skips unsupported languages', () => {
		expect(pickLocale('zh-CN,ja;q=0.8,pl;q=0.5')).toBe('pl');
	});

	it('returns undefined when nothing is supported or the header is missing', () => {
		expect(pickLocale('zh-CN,ja;q=0.8')).toBeUndefined();
		expect(pickLocale(null)).toBeUndefined();
		expect(pickLocale('')).toBeUndefined();
	});

	it('ignores q=0 (refused) languages', () => {
		expect(pickLocale('de;q=0,es;q=0.1')).toBe('es');
	});
});

describe('URL prefixes', () => {
	it('reads the prefix of a non-base locale only', () => {
		expect(localePrefixOf('/fr')).toBe('fr');
		expect(localePrefixOf('/fr/books/1')).toBe('fr');
		expect(localePrefixOf('/books')).toBeUndefined();
		expect(localePrefixOf('/en/books')).toBeUndefined();
		expect(localePrefixOf('/')).toBeUndefined();
	});

	it('strips the prefix and keeps the route', () => {
		expect(stripLocalePrefix('/de/books/1')).toBe('/books/1');
		expect(stripLocalePrefix('/de')).toBe('/');
		expect(stripLocalePrefix('/books')).toBe('/books');
	});

	it('adds the prefix, except for the base locale', () => {
		expect(localizePath('/', 'en')).toBe('/');
		expect(localizePath('/', 'pl')).toBe('/pl');
		expect(localizePath('/fr/books', 'de')).toBe('/de/books');
		expect(localizePath('/fr/books', 'en')).toBe('/books');
	});
});
