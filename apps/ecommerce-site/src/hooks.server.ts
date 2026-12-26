import { sequence, type Handle } from '@sveltejs/kit/hooks';
import { SECURITY_HEADERS } from '#lib/seo.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import {
	BASE_LOCALE,
	LOCALE_COOKIE,
	isLocale,
	localePrefixOf,
	localizePath,
	pickLocale
} from '#lib/locale-data.js';

const YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

// Page requests only: not assets, not SvelteKit data requests (__data.json), not form posts.
function isPageRequest(request: Request, pathname: string): boolean {
	return (
		request.method === 'GET' &&
		!pathname.endsWith('/__data.json') &&
		(request.headers.get('accept') ?? '').includes('text/html')
	);
}

// Visitor on "/" (English URL): send them to their saved language, or to the language their
// browser asks for. English visitors stay on "/". A URL with a language prefix always wins.
const localeRedirect: Handle = ({ event, resolve }) => {
	const { pathname } = event.url; // url.search is read only when redirecting: reading it during prerender fails the build
	const prefix = localePrefixOf(pathname);

	if (prefix) {
		// Remember the language of the last prefixed page the visitor opened.
		event.cookies.set(LOCALE_COOKIE, prefix, { path: '/', maxAge: YEAR_IN_SECONDS, sameSite: 'lax' });
	} else if (isPageRequest(event.request, pathname)) {
		const saved = event.cookies.get(LOCALE_COOKIE);
		const target = isLocale(saved) ? saved : pickLocale(event.request.headers.get('accept-language'));
		if (target && target !== BASE_LOCALE) {
			// A Response (not a thrown redirect) so that the Vary header is set on it too.
			return new Response(null, {
				status: 302,
				headers: { location: localizePath(pathname, target) + event.url.search, vary: 'Accept-Language, Cookie' }
			});
		}
	}
	return resolve(event);
};

const paraglideHandle: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request: localizedRequest, locale }) =>
		resolve(
			{ ...event, request: localizedRequest },
			{
				transformPageChunk: ({ html }) =>
					html.replace('%lang%', locale).replace('%dir%', getTextDirection(locale))
			}
		)
	);

// The page depends on the URL, the language cookie and Accept-Language, so caches must vary on them.
const varyHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	if (isPageRequest(event.request, event.url.pathname)) {
		const vary = response.headers.get('vary') ?? '';
		if (!vary.includes('Accept-Language')) {
			response.headers.set('vary', vary ? `${vary}, Accept-Language, Cookie` : 'Accept-Language, Cookie');
		}
	}
	return response;
};

// Security headers on every page response, redirects included (AB-115). The CSP is set by kit.csp.
const securityHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
	return response;
};

export const handle: Handle = sequence(securityHeaders, varyHeaders, localeRedirect, paraglideHandle);
