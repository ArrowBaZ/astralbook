// Probe Lulu shipping options per destination country (sandbox by default).
//
// Usage: node --env-file-if-exists=.env shipping-probe.mjs [--pod <pod_package_id>] [--countries FR,DE] [--pages 32]
// Needs LULU_CLIENT_KEY and LULU_CLIENT_SECRET (sandbox keys from developers.sandbox.lulu.com).
// Prints raw JSON on stdout (save it and diff it); a summary goes to stderr.
// Exit code 1 if any country failed or the token request failed.
// For development without keys, point LULU_BASE_URL at the local mock: node mock/lulu-mock.mjs

import { requireEnv } from './lib/env.mjs';
import {
	assertDottedPodPackageId,
	DEFAULT_COUNTRIES,
	fetchShippingOptions,
	getAccessToken,
	parseCountries
} from './lib/lulu.mjs';

const DEFAULT_BASE_URL = 'https://api.sandbox.lulu.com';
// Paperback sample from Lulu's docs. Replace with the hardcover ID once confirmed (AB-1003).
const DEFAULT_POD = '0600X0900.BW.STD.PB.060UW444.MXX';

function readOption(argv, name, fallback) {
	const i = argv.indexOf(name);
	if (i === -1) return fallback;
	const value = argv[i + 1];
	if (value === undefined || value.startsWith('--')) {
		throw new Error(`${name} needs a value`);
	}
	return value;
}

async function main(argv) {
	const { LULU_CLIENT_KEY: key, LULU_CLIENT_SECRET: secret } = requireEnv(['LULU_CLIENT_KEY', 'LULU_CLIENT_SECRET']);

	const baseUrl = process.env.LULU_BASE_URL ?? DEFAULT_BASE_URL;
	const podId = assertDottedPodPackageId(readOption(argv, '--pod', DEFAULT_POD));
	const countries = parseCountries(readOption(argv, '--countries', DEFAULT_COUNTRIES.join(',')));
	const pages = Number(readOption(argv, '--pages', '32'));
	if (!Number.isInteger(pages) || pages < 1) throw new Error('--pages must be a positive integer');

	const token = await getAccessToken({ baseUrl, key, secret });
	const results = [];
	for (const country of countries) {
		results.push(await fetchShippingOptions({ baseUrl, token, country, podId, pages }));
	}

	console.log(JSON.stringify(results, null, 2));
	for (const r of results) {
		console.error(r.error ? `${r.country}: ERROR ${r.error}` : `${r.country}: ok`);
	}
	return results.some((r) => r.error) ? 1 : 0;
}

try {
	process.exitCode = await main(process.argv.slice(2));
} catch (err) {
	console.error(err instanceof Error ? err.message : err);
	process.exitCode = 1;
}
