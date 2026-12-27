// Create one Lulu print job from the command line. Dry run by default: prints the request, sends nothing.
//
// node --env-file-if-exists=.env create-print-job.mjs --dry-run --pod 0600X0900.BW.STD.PB.060UW444.MXX \
//   --cover https://example.com/cover.pdf --interior https://example.com/interior.pdf
// node --env-file-if-exists=.env create-print-job.mjs --send ...   (sandbox only; needs LULU_CLIENT_KEY/SECRET)
//
// The sample address is used on purpose: no customer data is read or printed by this script.

import { requireEnv } from './lib/env.mjs';
import { SAMPLE_ADDRESSES } from './lib/lulu.mjs';
import { buildPrintJobRequest, createPrintJob } from './lib/print-job.mjs';
import { getAccessToken } from './lib/lulu.mjs';
import { randomUUID } from 'node:crypto';

const SANDBOX = 'https://api.sandbox.lulu.com';
const PRODUCTION = 'https://api.lulu.com';

function readOption(argv, name, fallback) {
	const i = argv.indexOf(name);
	if (i === -1) return fallback;
	const value = argv[i + 1];
	if (value === undefined || value.startsWith('--')) throw new Error(`${name} needs a value`);
	return value;
}

async function main(argv) {
	const send = argv.includes('--send');
	const production = argv.includes('--production');
	if (production && !send) throw new Error('--production only makes sense with --send');
	const baseUrl = production ? PRODUCTION : (process.env.LULU_BASE_URL ?? SANDBOX);
	if (send && production && process.env.LULU_CONFIRM_PRODUCTION !== 'yes') {
		throw new Error('refusing production: set LULU_CONFIRM_PRODUCTION=yes to confirm');
	}

	const request = buildPrintJobRequest({
		jobId: readOption(argv, '--job', randomUUID()),
		title: readOption(argv, '--title', 'Natal chart book (test)'),
		podId: readOption(argv, '--pod', '0600X0900.BW.STD.PB.060UW444.MXX'),
		coverUrl: readOption(argv, '--cover', ''),
		interiorUrl: readOption(argv, '--interior', ''),
		shippingLevel: readOption(argv, '--shipping', 'MAIL'),
		address: { ...SAMPLE_ADDRESSES[readOption(argv, '--country', 'FR')], country: readOption(argv, '--country', 'FR') },
		contactEmail: readOption(argv, '--email', 'test@example.com')
	});

	if (!send) {
		console.log(JSON.stringify(request, null, 2));
		console.error('dry run: nothing sent. Add --send to create the job in the sandbox.');
		return 0;
	}

	const { LULU_CLIENT_KEY: key, LULU_CLIENT_SECRET: secret } = requireEnv(['LULU_CLIENT_KEY', 'LULU_CLIENT_SECRET']);
	const token = await getAccessToken({ baseUrl, key, secret });
	const job = await createPrintJob({ baseUrl, token, body: request });
	console.log(JSON.stringify({ id: job.id, status: job.status?.name ?? job.status, external_id: job.external_id }, null, 2));
	return 0;
}

try {
	process.exitCode = await main(process.argv.slice(2));
} catch (err) {
	console.error(err instanceof Error ? err.message : err);
	process.exitCode = 1;
}
