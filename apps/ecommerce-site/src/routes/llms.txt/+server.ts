export const prerender = true;
import { siteOrigin } from '#lib/seo.js';
import type { RequestHandler } from './$types';

// llms.txt: a short map of the site for AI assistants and shopping agents. Only facts the site states.
export const GET: RequestHandler = ({ url }) => {
	const o = siteOrigin(process.env.PUBLIC_SITE_URL, url.origin);
	const text = `# Éditions Célestes

> Personalised natal chart books. Each book is made for one person, from their birth date, time and place: planets, signs, houses and aspects. Available in three editions and in 24 European languages of interface.

## Gift pages
- [Personalised natal chart book, a gift idea](${o}/natal-chart-book-gift): three editions (Generic €59, Personalised €89, Premium €119), bundles of two or three books with 10% and 15% off. French version: ${o}/fr/natal-chart-book-gift

## Other pages
- [Create a book](${o}/create): enter the birth details. Private, not indexed.
- [Journal](${o}/fr/journal): daily astrology notes (French only)
- [About](${o}/a-propos)
- [Legal notice](${o}/mentions-legales)
`;
	return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
