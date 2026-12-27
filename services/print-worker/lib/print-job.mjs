// Builds and sends a Lulu print job (AB-904). Pure builders are exported for tests.
// Field names follow Lulu's print-jobs request as we know it; check them against the sandbox response
// before the first real job (shortcut: not yet verified against a live sandbox call).

import { assertDottedPodPackageId } from './lulu.mjs';

const SHIPPING_LEVELS = ['MAIL', 'GROUND', 'EXPRESS'];
const MIN_PRODUCTION_DELAY = 60; // minutes; the cancellation window starts here (AB-807)
const TIMEOUT_MS = 30_000;

function requireHttps(name, url) {
	let parsed;
	try {
		parsed = new URL(url);
	} catch {
		throw new Error(`${name} is not a URL`);
	}
	if (parsed.protocol !== 'https:') throw new Error(`${name} must be https`);
	return url;
}

function requireAddress(address) {
	for (const field of ['street1', 'city', 'postcode', 'country']) {
		if (typeof address?.[field] !== 'string' || address[field].trim() === '') {
			throw new Error(`shipping address is missing ${field}`);
		}
	}
	return address;
}

// jobId is the book_jobs id: one Lulu job per book, so Lulu's external_id is unique per book.
export function buildPrintJobRequest({
	jobId,
	title,
	podId,
	coverUrl,
	interiorUrl,
	shippingLevel,
	address,
	contactEmail,
	quantity = 1,
	productionDelay = MIN_PRODUCTION_DELAY
}) {
	if (typeof jobId !== 'string' || jobId.length < 8) throw new Error('jobId is required');
	if (!SHIPPING_LEVELS.includes(shippingLevel)) {
		throw new Error(`shipping_level must be one of ${SHIPPING_LEVELS.join(', ')}`);
	}
	if (!Number.isInteger(productionDelay) || productionDelay < MIN_PRODUCTION_DELAY || productionDelay > 2880) {
		throw new Error('production_delay must be 60 to 2880 minutes');
	}
	if (!Number.isInteger(quantity) || quantity < 1) throw new Error('quantity must be a positive integer');
	if (typeof contactEmail !== 'string' || !contactEmail.includes('@')) throw new Error('contact email is required');

	return {
		contact_email: contactEmail,
		external_id: jobId,
		production_delay: productionDelay,
		shipping_level: shippingLevel,
		shipping_address: { ...requireAddress(address) },
		line_items: [
			{
				external_id: jobId,
				title: title ?? 'Natal chart book',
				quantity,
				printable_normalization: {
					cover: { source_url: requireHttps('coverUrl', coverUrl) },
					interior: { source_url: requireHttps('interiorUrl', interiorUrl) },
					pod_package_id: assertDottedPodPackageId(podId)
				}
			}
		]
	};
}

// Sends the job. Returns the Lulu job body on success; throws with the status on failure.
// The caller must store the returned id before doing anything else (AB-905).
export async function createPrintJob({ baseUrl, token, body, fetchImpl = fetch }) {
	const res = await fetchImpl(`${baseUrl}/print-jobs/`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(TIMEOUT_MS)
	});
	const text = await res.text();
	if (!res.ok) throw new Error(`print job rejected: ${res.status} ${text.slice(0, 300)}`);
	return JSON.parse(text);
}
