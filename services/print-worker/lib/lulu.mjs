// Lulu API helpers used by the print worker. Pure functions are exported for tests;
// network calls take the base URL and credentials as arguments, so nothing reads process.env here.

export const SAMPLE_ADDRESSES = Object.freeze({
	FR: { city: 'Paris', postcode: '75001', street1: '1 Rue de Rivoli' },
	DE: { city: 'Berlin', postcode: '10117', street1: 'Unter den Linden 1' },
	IT: { city: 'Roma', postcode: '00187', street1: 'Via del Corso 1' },
	ES: { city: 'Madrid', postcode: '28013', street1: 'Calle Mayor 1' },
	BE: { city: 'Bruxelles', postcode: '1000', street1: 'Rue de la Loi 1' },
	NL: { city: 'Amsterdam', postcode: '1012 JS', street1: 'Dam 1' },
	GB: { city: 'London', postcode: 'SW1A 1AA', street1: 'Buckingham Palace Rd' },
	US: { city: 'Washington', postcode: '20540', state: 'DC', street1: '101 Independence Ave SE' },
	JP: { city: 'Tokyo', postcode: '100-8111', street1: '1-1 Chiyoda' },
	AU: { city: 'Sydney', postcode: '2000', state: 'NSW', street1: 'Martin Pl 1' }
});

export const DEFAULT_COUNTRIES = Object.freeze(Object.keys(SAMPLE_ADDRESSES));

// Lulu pod package IDs are dotted (e.g. 0600X0900.BW.STD.PB.060UW444.MXX). The legacy
// non-dotted format stops working on 1 February 2027, so reject it here.
export function assertDottedPodPackageId(podId) {
	if (typeof podId !== 'string' || !podId.includes('.')) {
		throw new Error(`pod_package_id must use the dotted format, got "${podId}"`);
	}
	return podId;
}

// Parses "FR,DE" into a list of known country codes. Throws on anything unknown.
export function parseCountries(value) {
	const codes = value
		.split(',')
		.map((c) => c.trim().toUpperCase())
		.filter(Boolean);
	if (codes.length === 0) throw new Error('no countries given');
	const unknown = codes.filter((c) => !(c in SAMPLE_ADDRESSES));
	if (unknown.length > 0) {
		throw new Error(`no sample address for: ${unknown.join(', ')}`);
	}
	return codes;
}

export function buildShippingRequest({ country, podId, pages, currency = 'EUR' }) {
	assertDottedPodPackageId(podId);
	return {
		currency,
		line_items: [{ page_count: pages, pod_package_id: podId, quantity: 1 }],
		shipping_address: { ...SAMPLE_ADDRESSES[country], country }
	};
}

const TIMEOUT_MS = 15_000;

export async function getAccessToken({ baseUrl, key, secret, fetchImpl = fetch }) {
	const basic = Buffer.from(`${key}:${secret}`).toString('base64');
	const res = await fetchImpl(`${baseUrl}/auth/realms/glasstree/protocol/openid-connect/token`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			Authorization: `Basic ${basic}`
		},
		body: 'grant_type=client_credentials',
		signal: AbortSignal.timeout(TIMEOUT_MS)
	});
	if (!res.ok) throw new Error(`token request failed: ${res.status} ${await res.text()}`);
	const body = await res.json();
	return body.access_token;
}

// Returns { country, options } on success or { country, error } on failure. Never throws.
export async function fetchShippingOptions({
	baseUrl,
	token,
	country,
	podId,
	pages,
	fetchImpl = fetch
}) {
	try {
		const res = await fetchImpl(`${baseUrl}/shipping-options/`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
			body: JSON.stringify(buildShippingRequest({ country, podId, pages })),
			signal: AbortSignal.timeout(TIMEOUT_MS)
		});
		const text = await res.text();
		if (!res.ok) return { country, error: `${res.status}: ${text.slice(0, 300)}` };
		return { country, options: JSON.parse(text) };
	} catch (err) {
		return { country, error: err instanceof Error ? err.message : String(err) };
	}
}
