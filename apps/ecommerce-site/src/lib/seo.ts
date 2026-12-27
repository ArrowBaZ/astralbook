// Search and security metadata as pure functions, so the tests run in node.
import { EU_LOCALES, localesFor, localizePath, stripLocalePrefix } from './locale-data.js';

// Sent on every response (AB-115). The CSP is set by kit.csp in vite.config.ts.
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
	'strict-transport-security': 'max-age=31536000; includeSubDomains',
	'x-content-type-options': 'nosniff',
	'referrer-policy': 'strict-origin-when-cross-origin',
	'permissions-policy': 'camera=(), microphone=(), geolocation=()'
};

// Canonical origin: PUBLIC_SITE_URL when set, else the origin of the request.
export function siteOrigin(configured: string | undefined, requestOrigin: string): string {
	return (configured?.trim() || requestOrigin).replace(/\/+$/, '');
}

// Pages that must not appear in search: the birth form, checkout and the preview (AB-1307).
const PRIVATE_ROUTES = ['/create', '/checkout', '/preview'];

export function isPrivateRoute(pathname: string): boolean {
	return PRIVATE_ROUTES.includes(stripLocalePrefix(pathname));
}

function escapeXml(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// One <url> per route and language, with the hreflang set of that route (AB-1304).
export function sitemapXml(origin: string, routes: readonly string[]): string {
	const entries = routes
		.filter((route) => !isPrivateRoute(route))
		.flatMap((route) => {
			const locales = localesFor(route);
			const alternates = locales.map(
				(code) => `\t\t<xhtml:link rel="alternate" hreflang="${code}" href="${escapeXml(origin + localizePath(route, code))}" />`
			);
			if (locales.includes('en')) {
				alternates.push(`\t\t<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(origin + localizePath(route, 'en'))}" />`);
			}
			return locales.map(
				(code) => `\t<url>\n\t\t<loc>${escapeXml(origin + localizePath(route, code))}</loc>\n${alternates.join('\n')}\n\t</url>`
			);
		});
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
}

// The cart and checkout are kept out of crawling in every language (AB-1307).
export function robotsTxt(origin: string): string {
	const disallow = EU_LOCALES.map((code) => `Disallow: ${localizePath('/checkout', code)}`);
	return ['User-agent: *', ...disallow, '', `Sitemap: ${origin}/sitemap.xml`, ''].join('\n');
}
