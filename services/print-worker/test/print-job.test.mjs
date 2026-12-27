import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPrintJobRequest, createPrintJob } from '../lib/print-job.mjs';

const address = { street1: '1 Rue de Rivoli', city: 'Paris', postcode: '75001', country: 'FR' };
const base = {
	jobId: '0f8fad5b-d9cb-469f-a165-8c45a7f1a2b3',
	podId: '0600X0900.BW.STD.PB.060UW444.MXX',
	coverUrl: 'https://storage.example.com/cover.pdf',
	interiorUrl: 'https://storage.example.com/interior.pdf',
	shippingLevel: 'MAIL',
	address,
	contactEmail: 'owner@example.com'
};

test('external_id is the book job id, never the order id', () => {
	const body = buildPrintJobRequest(base);
	assert.equal(body.external_id, base.jobId);
	assert.equal(body.line_items[0].external_id, base.jobId);
});

test('dotted pod id and https file URLs are required', () => {
	assert.throws(() => buildPrintJobRequest({ ...base, podId: '0600X0900BWSTDPB060UW444MXX' }), /dotted/);
	assert.throws(() => buildPrintJobRequest({ ...base, interiorUrl: 'http://x.example/i.pdf' }), /must be https/);
});

test('shipping level and production delay are checked', () => {
	assert.throws(() => buildPrintJobRequest({ ...base, shippingLevel: 'DRONE' }), /shipping_level/);
	assert.throws(() => buildPrintJobRequest({ ...base, productionDelay: 30 }), /production_delay/);
	assert.equal(buildPrintJobRequest(base).production_delay, 60);
});

test('address must be complete', () => {
	assert.throws(() => buildPrintJobRequest({ ...base, address: { ...address, street1: ' ' } }), /street1/);
});

test('createPrintJob posts to /print-jobs/ and returns the job', async () => {
	const calls = [];
	const fetchImpl = async (url, init) => {
		calls.push({ url, init });
		return new Response(JSON.stringify({ id: 'lulu-123', external_id: base.jobId }), { status: 201 });
	};
	const job = await createPrintJob({ baseUrl: 'https://api.sandbox.lulu.com', token: 't', body: buildPrintJobRequest(base), fetchImpl });
	assert.equal(job.id, 'lulu-123');
	assert.equal(calls[0].url, 'https://api.sandbox.lulu.com/print-jobs/');
	assert.equal(calls[0].init.headers.Authorization, 'Bearer t');
});

test('createPrintJob throws with the status when Lulu refuses', async () => {
	const fetchImpl = async () => new Response('bad address', { status: 400 });
	await assert.rejects(
		createPrintJob({ baseUrl: 'https://api.sandbox.lulu.com', token: 't', body: buildPrintJobRequest(base), fetchImpl }),
		/400/
	);
});
