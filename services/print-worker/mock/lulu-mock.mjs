// Local stand-in for the Lulu sandbox, for development and tests without keys.
// The response shapes are GUESSES based on the probe's request, NOT recorded Lulu responses.
// Replace them with recorded responses from the sandbox (AB-1003) before relying on the numbers.
//
// Run: node mock/lulu-mock.mjs [port]   then set LULU_BASE_URL=http://127.0.0.1:<port>
import { createServer } from 'node:http';

const SERVICE_LEVELS = ['MAIL', 'PRIORITY_MAIL', 'GROUND', 'EXPRESS'];

export function createLuluMock() {
	return createServer(async (req, res) => {
		const send = (status, body) => {
			res.writeHead(status, { 'Content-Type': 'application/json' });
			res.end(JSON.stringify(body));
		};
		if (req.method === 'POST' && req.url?.startsWith('/auth/realms/glasstree/protocol/openid-connect/token')) {
			return send(200, { access_token: 'mock-token', expires_in: 300, token_type: 'bearer' });
		}
		if (req.method === 'POST' && req.url?.startsWith('/shipping-options')) {
			if (req.headers.authorization !== 'Bearer mock-token') return send(401, { detail: 'invalid token' });
			let body = '';
			for await (const chunk of req) body += chunk;
			const payload = JSON.parse(body || '{}');
			const pages = payload.line_items?.[0]?.page_count ?? 32;
			const country = payload.shipping_address?.country ?? 'XX';
			// Fake but deterministic: cost grows with page count and differs per country.
			const base = country === 'US' || country === 'AU' ? 9.5 : 4.5;
			return send(200, {
				MOCK: true,
				options: SERVICE_LEVELS.map((level, i) => ({
					level,
					cost: { currency: payload.currency ?? 'EUR', total_cost_excl_tax: (base + i * 2 + pages * 0.02).toFixed(2) }
				}))
			});
		}
		return send(404, { detail: 'not found in mock' });
	});
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const port = Number(process.argv[2] ?? 8787);
	createLuluMock().listen(port, '127.0.0.1', () => {
		console.error(`Lulu mock on http://127.0.0.1:${port} (responses are guesses, see file header)`);
	});
}
