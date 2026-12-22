// The language the printed book is written in. Chosen per book (cart line), kept per line in the order.
// Default: the visitor's UI language if it is supported, otherwise English. The visitor can change it.
import { BASE_LOCALE, isLocale, type Locale } from './locale-data.js';

export type BookLanguage = Locale;

export function defaultBookLanguage(uiLocale: string): BookLanguage {
	return isLocale(uiLocale) ? uiLocale : BASE_LOCALE;
}

export function assertBookLanguage(value: unknown): BookLanguage {
	if (!isLocale(value)) {
		throw new Error(`unsupported book language: ${String(value)}`);
	}
	return value;
}

export interface CartLine {
	productId: string;
	quantity: number;
	// Required on every line: checkout shows it per article and the order keeps it.
	bookLanguage: BookLanguage;
}

// Builds a cart line. Without an explicit language, the visitor's UI language is used.
export function createCartLine(input: {
	productId: string;
	quantity: number;
	uiLocale: string;
	bookLanguage?: unknown;
}): CartLine {
	if (!input.productId) throw new Error('productId is required');
	if (!Number.isInteger(input.quantity) || input.quantity < 1) {
		throw new Error('quantity must be a positive integer');
	}
	const bookLanguage =
		input.bookLanguage === undefined
			? defaultBookLanguage(input.uiLocale)
			: assertBookLanguage(input.bookLanguage);
	return { productId: input.productId, quantity: input.quantity, bookLanguage };
}
