import { describe, expect, it } from 'vitest';
import { localesFor } from './locale-data.js';
import { isPrivateRoute, robotsTxt, siteOrigin, sitemapXml } from './seo.js';

describe('siteOrigin', () => {
	it('prefers the configured URL and drops trailing slashes', () => {
		expect(siteOrigin('https://astralbook.example/', 'http://localhost')).toBe('https://astralbook.example');
		expect(siteOrigin(undefined, 'http://localhost:4173')).toBe('http://localhost:4173');
	});
});

describe('isPrivateRoute', () => {
	it('matches the private routes in every language', () => {
		expect(isPrivateRoute('/create')).toBe(true);
		expect(isPrivateRoute('/fr/checkout')).toBe(true);
		expect(isPrivateRoute('/de/preview')).toBe(true);
		expect(isPrivateRoute('/natal-chart-book-gift')).toBe(false);
		expect(isPrivateRoute('/creative')).toBe(false);
	});
});

describe('localesFor', () => {
	it('gives the journal to French only', () => {
		expect(localesFor('/journal/belier')).toEqual(['fr']);
		expect(localesFor('/fr/journal')).toEqual(['fr']);
		expect(localesFor('/natal-chart-book-gift').length).toBe(24);
	});
});

describe('sitemapXml', () => {
	const xml = sitemapXml('https://astralbook.example', ['/', '/journal', '/create']);

	it('lists public routes and leaves out private ones', () => {
		expect(xml).not.toContain('/create');
		expect(xml).toContain('<loc>https://astralbook.example/fr</loc>');
	});

	it('puts the journal in French only, with x-default on the English URL', () => {
		expect(xml).toContain('<loc>https://astralbook.example/fr/journal</loc>');
		expect(xml).not.toContain('<loc>https://astralbook.example/de/journal</loc>');
		expect(xml).toContain('hreflang="x-default" href="https://astralbook.example/"');
	});
});

describe('robotsTxt', () => {
	const txt = robotsTxt('https://astralbook.example');

	it('disallows checkout in every language and names the sitemap', () => {
		expect(txt).toContain('Disallow: /checkout');
		expect(txt).toContain('Disallow: /fr/checkout');
		expect(txt).toContain('Sitemap: https://astralbook.example/sitemap.xml');
	});
});
