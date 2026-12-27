// First-party funnel events: no cookies, no storage, no IP or user agent kept. The session id lives in memory and ends with the tab.
// Rows go to analytics_events (supabase/migrations/0003_analytics.sql) with the public anon key.
// Both variables are read from the build environment; missing or empty turns tracking off.
import { browser } from '$app/environment';
import { env } from '$env/dynamic/public';
import { getLocale } from '#lib/paraglide/runtime.js';

export type FunnelEvent = 'page_view' | 'create_step' | 'cart_add';

let session: string | undefined;

// The only fields the table accepts. No query string, no personal data.
export function eventBody(name: FunnelEvent, route: string, locale: string, sessionId: string, step?: number) {
	return { session_id: sessionId, name, route, step: step ?? null, locale };
}

export function track(name: FunnelEvent, route: string, step?: number): void {
	// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- shortcut: $env types do not resolve (tsconfig extends $app/tsconfig), remove these disables once the tsconfig is fixed
	const url = env.PUBLIC_SUPABASE_URL;
	// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- shortcut: $env types do not resolve (tsconfig extends $app/tsconfig), remove these disables once the tsconfig is fixed
	const key = env.PUBLIC_SUPABASE_ANON_KEY;
	if (!browser || !url || !key) return;
	session ??= crypto.randomUUID();
	fetch(`${url}/rest/v1/analytics_events`, {
		method: 'POST',
		// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- shortcut: $env types do not resolve (tsconfig extends $app/tsconfig), remove these disables once the tsconfig is fixed
		headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json', prefer: 'return=minimal' },
		body: JSON.stringify(eventBody(name, route, getLocale(), session, step)),
		keepalive: true
	}).catch(() => {}); // analytics must never break the page
}
