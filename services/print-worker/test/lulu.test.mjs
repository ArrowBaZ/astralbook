import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	assertDottedPodPackageId,
	buildShippingRequest,
	fetchShippingOptions,
	parseCountries
} from '../lib/lulu.mjs';

test('parseCountries normalises case and whitespace', () => {
	assert.deepEqual(parseCountries(' fr, de ,IT'), ['FR', 'DE', 'IT']);
});

test('parseCountries rejects an empty list', () => {
	assert.throws(() => parseCountries(' , '), /no countries given/);
});

test('parseCountries rejects unknown codes', () => {
	assert.throws(() => parseCountries('FR,XX'), /no sample address for: XX/);
});

test('assertDottedPodPackageId rejects the legacy non-dotted format', () => {
	assert.throws(() => assertDottedPodPackageId('0600X0900BWSTDPB060UW444MXX'), /dotted format/);
	assert.equal(assertDottedPodPackageId('0600X0900.BW.STD.PB.060UW444.MXX'), '0600X0900.BW.STD.PB.060UW444.MXX');
});

test('buildShippingRequest builds the shipping-options body', () => {
	const body = buildShippingRequest({ country: 'FR', podId: '0600X0900.BW.STD.PB.060UW444.MXX', pages: 32 });
	assert.equal(body.currency, 'EUR');
	assert.deepEqual(body.line_items, [
		{ page_count: 32, pod_package_id: '0600X0900.BW.STD.PB.060UW444.MXX', quantity: 1 }
	]);
	assert.equal(body.shipping_address.country, 'FR');
	assert.equal(body.shipping_address.city, 'Paris');
});

test('fetchShippingOptions returns an error entry instead of throwing', async () => {
	const fetchImpl = async () => {
		throw new Error('network down');
	};
	const result = await fetchShippingOptions({
		baseUrl: 'https://example.invalid',
		token: 't',
		country: 'DE',
		podId: '0600X0900.BW.STD.PB.060UW444.MXX',
		pages: 32,
		fetchImpl
	});
	assert.deepEqual(result, { country: 'DE', error: 'network down' });
});

test('fetchShippingOptions reports a non-2xx response as an error', async () => {
	const fetchImpl = async () => new Response('bad pod', { status: 400 });
	const result = await fetchShippingOptions({
		baseUrl: 'https://example.invalid',
		token: 't',
		country: 'FR',
		podId: '0600X0900.BW.STD.PB.060UW444.MXX',
		pages: 32,
		fetchImpl
	});
	assert.equal(result.country, 'FR');
	assert.match(result.error, /^400: bad pod/);
});
