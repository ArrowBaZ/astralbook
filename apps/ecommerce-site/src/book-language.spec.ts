import { describe, expect, it } from 'vitest';
import { assertBookLanguage, createCartLine, defaultBookLanguage } from '#lib/book-language.js';

describe('defaultBookLanguage', () => {
	it('follows the visitor language when it is supported', () => {
		expect(defaultBookLanguage('pl')).toBe('pl');
	});

	it('falls back to English for unknown codes', () => {
		expect(defaultBookLanguage('zz')).toBe('en');
	});
});

describe('assertBookLanguage', () => {
	it('throws for an unsupported language', () => {
		expect(() => assertBookLanguage('ja')).toThrow(/unsupported book language: ja/);
	});
});

describe('createCartLine', () => {
	it('defaults the book language to the visitor language', () => {
		expect(createCartLine({ productId: 'book-1', quantity: 2, uiLocale: 'it' })).toEqual({
			productId: 'book-1',
			quantity: 2,
			bookLanguage: 'it'
		});
	});

	it('keeps the language the visitor chose, even when it differs from the UI language', () => {
		const line = createCartLine({ productId: 'book-1', quantity: 1, uiLocale: 'it', bookLanguage: 'de' });
		expect(line.bookLanguage).toBe('de');
	});

	it('rejects a quantity below one and a missing product', () => {
		expect(() => createCartLine({ productId: 'b', quantity: 0, uiLocale: 'en' })).toThrow(/quantity/);
		expect(() => createCartLine({ productId: '', quantity: 1, uiLocale: 'en' })).toThrow(/productId/);
	});
});
