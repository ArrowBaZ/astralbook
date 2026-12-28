// Cart state shared by the header, the cart drawer, the product and the create pages. Lives in memory only.
// shortcut: no server cart yet; prices are display values until the server price table lands (AB-702).
import { EDITIONS } from './editions.js';

export const PDF_PRICE = 18;

export const cart = $state({
	open: false,
	quantity: 1,
	pdf: false,
	edition: EDITIONS[1].id,
	unitPrice: EDITIONS[1].price,
	discount: 0 // euros off the whole order, from the bundle chosen on the product page
});

export function itemCount(): number {
	return cart.quantity + (cart.pdf ? 1 : 0);
}

export function total(): number {
	const books = cart.quantity * cart.unitPrice - cart.discount;
	return Math.max(0, books) + (cart.pdf ? PDF_PRICE : 0);
}
