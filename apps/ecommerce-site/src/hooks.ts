import type { Reroute } from '@sveltejs/kit/hooks';
import { deLocalizeUrl } from '#lib/paraglide/runtime.js';

// Lets /fr/... routes resolve to the same SvelteKit routes as the base locale.
export const reroute: Reroute = (request) => {
	return deLocalizeUrl(request.url).pathname;
};
