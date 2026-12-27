export const prerender = true;
import { JOURNAL_SIGNS } from '#lib/journal.js';
import { sitemapXml, siteOrigin } from '#lib/seo.js';
import type { RequestHandler } from './$types';

// Catalogue and content pages in every language they exist in (AB-1304). Private pages are left out.
export const GET: RequestHandler = ({ url }) => {
	const routes = ['/', '/natal-chart-book-gift', '/journal', '/a-propos', '/mentions-legales', ...JOURNAL_SIGNS.map((s) => `/journal/${s.slug}`)];
	return new Response(sitemapXml(siteOrigin(process.env.PUBLIC_SITE_URL, url.origin), routes), {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
};
