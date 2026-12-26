export const prerender = true;
import faviconSvg from '#lib/assets/favicon.svg?raw';

// Browsers ask for /favicon.ico by default. The site's icon is SVG, which browsers accept under any name.
export const GET = () =>
	new Response(faviconSvg, {
		headers: {
			'content-type': 'image/svg+xml',
			'cache-control': 'public, max-age=86400'
		}
	});
