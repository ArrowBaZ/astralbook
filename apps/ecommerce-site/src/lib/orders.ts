// Saves a draft order in Supabase, then asks create-payment for the Mollie checkout URL.
// The browser sends product ids only. The server prices them from the products table (AB-1416).
// Each bundle is its own product row, so the discount is already in its price: book-<edition>-<copies>.
import { env } from '$env/dynamic/public';
import type { BirthInput } from './birth-data.js';
import type { EditionId } from './editions.js';

export const PDF_PRODUCT_ID = 'pdf';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class OrderError extends Error {}

export interface OrderInput {
	email: string;
	birth: Partial<BirthInput>;
	edition: EditionId;
	copies: number;
	pdf: boolean;
}

export function orderLines(
	input: OrderInput,
): { product_id: string; quantity: number }[] {
	if (![1, 2, 3].includes(input.copies))
		throw new OrderError('copies out of range');
	const lines = [
		{ product_id: `book-${input.edition}-${input.copies}`, quantity: 1 },
	];
	if (input.pdf) lines.push({ product_id: PDF_PRODUCT_ID, quantity: 1 });
	return lines;
}

export async function placeOrder(
	input: OrderInput,
	config: { url: string; key: string },
	fetcher: typeof fetch = fetch,
): Promise<string> {
	if (!EMAIL.test(input.email.trim())) throw new OrderError('invalid email');
	if (
		!input.birth.firstName ||
		!input.birth.birthDate ||
		!input.birth.birthPlace
	)
		throw new OrderError('birth data missing');
	const lines = orderLines(input);

	const orderId = crypto.randomUUID();
	const headers = {
		apikey: config.key,
		authorization: `Bearer ${config.key}`,
		'content-type': 'application/json',
	};
	const send = (path: string, body: unknown, prefer = false) =>
		fetcher(`${config.url}${path}`, {
			method: 'POST',
			headers: prefer ? { ...headers, prefer: 'return=minimal' } : headers,
			body: JSON.stringify(body),
		});

	const order = await send(
		'/rest/v1/orders',
		{ id: orderId, email: input.email.trim(), birth_data: input.birth },
		true,
	);
	if (!order.ok) throw new OrderError(`orders insert failed: ${order.status}`);

	const items = await send(
		'/rest/v1/order_items',
		lines.map((line) => ({ order_id: orderId, ...line })),
		true,
	);
	if (!items.ok)
		throw new OrderError(`order_items insert failed: ${items.status}`);

	const payment = await send('/functions/v1/create-payment', {
		order_id: orderId,
	});
	const body: unknown = await payment.json().catch(() => undefined);
	const url =
		typeof body === 'object' && body !== null
			? (body as { checkout_url?: unknown }).checkout_url
			: undefined;
	if (!payment.ok || typeof url !== 'string')
		throw new OrderError(`create-payment failed: ${payment.status}`);
	return url;
}

// Public values from the build environment. Missing values make the checkout fail with a message, not a crash.
export function backendConfig(): { url: string; key: string } | undefined {
	// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- shortcut: $env types do not resolve (tsconfig extends $app/tsconfig), remove these disables once the tsconfig is fixed
	const url: string | undefined = env.PUBLIC_SUPABASE_URL;
	// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- shortcut: $env types do not resolve (tsconfig extends $app/tsconfig), remove these disables once the tsconfig is fixed
	const key: string | undefined = env.PUBLIC_SUPABASE_ANON_KEY;
	return url && key ? { url, key } : undefined;
}
