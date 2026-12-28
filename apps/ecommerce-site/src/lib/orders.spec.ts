import { describe, expect, it, vi } from 'vitest';
import {
	OrderError,
	orderLines,
	placeOrder,
	type OrderInput,
} from './orders.js';

const input: OrderInput = {
	email: ' reader@example.com ',
	birth: { firstName: 'Ana', birthDate: '1990-04-12', birthPlace: 'Lyon' },
	edition: 'personalised',
	copies: 2,
	pdf: false,
};
const config = { url: 'https://example.supabase.co', key: 'anon' };

// Reads the JSON body that a call sent (fetch's second argument).
const bodyOf = (call: [unknown, RequestInit?] | undefined) => JSON.parse(call?.[1]?.body as string) as unknown;

const response = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status });

describe('orderLines', () => {
	it('uses one product row per edition and bundle size', () => {
		expect(orderLines(input)).toEqual([
			{ product_id: 'book-personalised-2', quantity: 1 },
		]);
	});

	it('adds the PDF as its own line when chosen', () => {
		expect(
			orderLines({ ...input, pdf: true }).map((l) => l.product_id),
		).toEqual(['book-personalised-2', 'pdf']);
	});

	it('rejects a bundle size that has no product row', () => {
		expect(() => orderLines({ ...input, copies: 4 })).toThrow(OrderError);
	});
});

describe('placeOrder', () => {
	it('saves the order, its lines, then returns the checkout URL', async () => {
		const fetcher = vi
			.fn<typeof fetch>()
			.mockResolvedValueOnce(response(201))
			.mockResolvedValueOnce(response(201))
			.mockResolvedValueOnce(
				response(200, { checkout_url: 'https://mollie.test/checkout/1' }),
			);

		await expect(placeOrder(input, config, fetcher)).resolves.toBe(
			'https://mollie.test/checkout/1',
		);

		const [ordersCall, itemsCall, paymentCall] = fetcher.mock.calls;
		expect(ordersCall[0]).toBe('https://example.supabase.co/rest/v1/orders');
		const order = bodyOf(ordersCall) as {
			id: string;
			email: string;
			birth_data: unknown;
		};
		expect(order.email).toBe('reader@example.com');
		expect(order.birth_data).toEqual(input.birth);
		const items = bodyOf(itemsCall) as {
			order_id: string;
		}[];
		expect(items).toEqual([
			{ order_id: order.id, product_id: 'book-personalised-2', quantity: 1 },
		]);
		expect(bodyOf(paymentCall)).toEqual({
			order_id: order.id,
		});
		expect(paymentCall[0]).toBe(
			'https://example.supabase.co/functions/v1/create-payment',
		);
	});

	it('sends nothing when the email is invalid', async () => {
		const fetcher = vi.fn<typeof fetch>();
		await expect(
			placeOrder({ ...input, email: 'not-an-email' }, config, fetcher),
		).rejects.toThrow(OrderError);
		expect(fetcher).not.toHaveBeenCalled();
	});

	it('fails when the payment step is refused, so the page can show an error', async () => {
		const fetcher = vi
			.fn<typeof fetch>()
			.mockResolvedValueOnce(response(201))
			.mockResolvedValueOnce(response(201))
			.mockResolvedValueOnce(response(409, { error: 'products are missing' }));
		await expect(placeOrder(input, config, fetcher)).rejects.toThrow(
			'create-payment failed: 409',
		);
	});
});
