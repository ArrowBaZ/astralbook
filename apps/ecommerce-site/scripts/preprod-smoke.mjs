// Preprod smoke run on the built app (AB-1411). Start the app first:
//   npm run build && PUBLIC_SITE_URL=https://<domain> node build
// Then: node scripts/preprod-smoke.mjs [base-url]   (default http://localhost:4173)
// Checks HTTP status, security headers, per-page metadata, noindex, sitemap and robots.
// Not covered: desktop/mobile layout, browser console errors and failed requests (needs a browser run).
const base = (process.argv[2] ?? 'http://localhost:4173').replace(/\/+$/, '');
const origin = (process.env.PUBLIC_SITE_URL ?? base).replace(/\/+$/, '');

const ROUTES = ['/', '/journal', '/journal/scorpion', '/natal-chart-book-gift', '/checkout', '/a-propos', '/mentions-legales', '/preview', '/create'];
const PRIVATE = new Set(['/checkout', '/preview', '/create']);
const LOCALES = ['en', 'fr'];
const SECURITY = [
	['strict-transport-security', /max-age=\d+/],
	['x-content-type-options', /^nosniff$/],
	['referrer-policy', /^strict-origin-when-cross-origin$/],
	['permissions-policy', /camera=\(\)/],
	['content-security-policy', /script-src 'self' 'sha256-[^']+'/]
];

const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };
const pathFor = (route, locale) => (locale === 'en' ? route : route === '/' ? '/fr' : `/fr${route}`);
const grab = (html, re) => html.match(re)?.[1] ?? null;

async function get(path) {
	return fetch(base + path, { redirect: 'manual', headers: { accept: 'text/html' } });
}

let views = 0;
for (const route of ROUTES) {
	for (const locale of LOCALES) {
		const path = pathFor(route, locale);
		const res = await get(path);
		views++;
		const expected = route.startsWith('/journal') && locale !== 'fr' ? 404 : 200;
		check(res.status === expected, `${path}: status ${res.status}, expected ${expected}`);
		if (res.status !== 200) continue;

		const html = await res.text();
		const meta = {
			title: grab(html, /<title>([^<]*)<\/title>/),
			description: grab(html, /<meta name="description" content="([^"]*)"/),
			canonical: grab(html, /<link rel="canonical" href="([^"]*)"/),
			robots: grab(html, /<meta name="robots" content="([^"]*)"/),
			ogTitle: grab(html, /<meta property="og:title" content="([^"]*)"/),
			ogDescription: grab(html, /<meta property="og:description" content="([^"]*)"/),
			ogImage: grab(html, /<meta property="og:image" content="([^"]*)"/),
			lang: grab(html, /<html lang="([^"]*)"/)
		};
		check(!!meta.title, `${path}: no title`);
		check(!!meta.description, `${path}: no meta description`);
		check(meta.canonical === origin + path, `${path}: canonical is ${meta.canonical}`);
		check(!!meta.ogTitle && !!meta.ogDescription, `${path}: no og:title or og:description`);
		check(!!meta.ogImage, `${path}: no og:image`);
		check(meta.lang === locale, `${path}: html lang is ${meta.lang}`);
		check(PRIVATE.has(route) === (meta.robots === 'noindex'), `${path}: robots is ${meta.robots}`);
		for (const [name, re] of SECURITY) {
			const value = res.headers.get(name) ?? '';
			check(re.test(value), `${path}: header ${name} is "${value}"`);
		}
	}
}

const sitemap = await get('/sitemap.xml');
const sitemapXml = await sitemap.text();
check(sitemap.status === 200 && sitemapXml.includes('<urlset'), `/sitemap.xml: status ${sitemap.status}`);
check(sitemapXml.includes(`${origin}/fr/journal`), '/sitemap.xml: no French journal entry');
check(!/\/(create|checkout|preview)[<\/]/.test(sitemapXml), '/sitemap.xml: lists a private page');

const robots = await get('/robots.txt');
const robotsTxt = await robots.text();
check(robots.status === 200, `/robots.txt: status ${robots.status}`);
check(robotsTxt.includes(`Sitemap: ${origin}/sitemap.xml`), '/robots.txt: no Sitemap line');
check(robotsTxt.includes('Disallow: /checkout') && robotsTxt.includes('Disallow: /fr/checkout'), '/robots.txt: checkout not disallowed');

console.log(`Smoke run against ${base} (canonical origin ${origin}): ${views} page views, ${failures.length} failure(s)`);
for (const f of failures) console.log('  FAIL ' + f);
process.exitCode = failures.length ? 1 : 0;
