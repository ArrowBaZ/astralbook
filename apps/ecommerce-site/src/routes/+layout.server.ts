import { siteOrigin } from '#lib/seo.js';
import type { LayoutServerLoad } from './$types';

// PUBLIC_SITE_URL is read on the server and handed to the pages, for canonical URLs (AB-1308).
export const load: LayoutServerLoad = ({ url }) => ({
	siteOrigin: siteOrigin(process.env.PUBLIC_SITE_URL, url.origin)
});
