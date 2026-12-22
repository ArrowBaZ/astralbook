import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createLuluMock } from '../mock/lulu-mock.mjs';
import { getAccessToken, fetchShippingOptions } from '../lib/lulu.mjs';
import { requireEnv } from '../lib/env.mjs';

let server;
let baseUrl;

before(async () => {
	server = createLuluMock();
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

test('mock issues a token and the probe helpers accept it', async () => {
	const token = await getAccessToken({ baseUrl, key: 'k', secret: 's' });
	assert.equal(token, 'mock-token');
	const result = await fetchShippingOptions({
		baseUrl, token, country: 'FR', podId: '0600X0900.BW.STD.PB.060UW444.MXX', pages: 32
	});
	assert.equal(result.country, 'FR');
	assert.equal(result.options.options.length, 4);
});

test('mock rejects a wrong token, so auth failures show up in tests', async () => {
	const result = await fetchShippingOptions({
		baseUrl, token: 'wrong', country: 'FR', podId: '0600X0900.BW.STD.PB.060UW444.MXX', pages: 32
	});
	assert.match(result.error, /^401/);
});

test('requireEnv lists every missing name at once', () => {
	assert.throws(() => requireEnv(['A_KEY', 'B_KEY'], { A_KEY: 'x' }), /Missing environment variables: B_KEY/);
	assert.deepEqual(requireEnv(['A_KEY'], { A_KEY: 'x' }), { A_KEY: 'x' });
});
