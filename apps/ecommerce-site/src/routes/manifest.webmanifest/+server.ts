export const prerender = true;
// Web app manifest: name and colours for "add to home screen" and browser chrome.
export const GET = () =>
	new Response(
		JSON.stringify({
			name: 'Éditions Célestes',
			short_name: 'Célestes',
			start_url: '/',
			display: 'browser',
			background_color: '#faf8f5',
			theme_color: '#2c2c2a',
			icons: [{ src: '/favicon.ico', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
		}),
		{ headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=86400' } }
	);
