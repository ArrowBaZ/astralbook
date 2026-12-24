// Display data for the editions and bundles. Prices come from the Stitch mock.
// shortcut: prices are hard-coded for display only, the server price table replaces them (AB-702)
export type EditionId = 'generic' | 'personalised' | 'premium';

export interface Edition {
	id: EditionId;
	price: number;
	featured: boolean;
}

export const EDITIONS: readonly Edition[] = [
	{ id: 'generic', price: 59, featured: false },
	{ id: 'personalised', price: 89, featured: true },
	{ id: 'premium', price: 119, featured: false }
];

export interface Bundle {
	copies: 1 | 2 | 3;
	discount: number; // euros off the total
}

export const BUNDLES: readonly Bundle[] = [
	{ copies: 1, discount: 0 },
	{ copies: 2, discount: 15 },
	{ copies: 3, discount: 30 }
];

export function formatEuro(amount: number, locale: string, fractionDigits = 0): string {
	return new Intl.NumberFormat(locale, {
		style: 'currency',
		currency: 'EUR',
		minimumFractionDigits: fractionDigits,
		maximumFractionDigits: fractionDigits
	}).format(amount);
}
