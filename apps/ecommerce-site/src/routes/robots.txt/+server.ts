export const prerender = true;
import { robotsTxt, siteOrigin } from '#lib/seo.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url }) =>
	new Response(robotsTxt(siteOrigin(process.env.PUBLIC_SITE_URL, url.origin)), {
		headers: { 'content-type': 'text/plain; charset=utf-8' }
	});
