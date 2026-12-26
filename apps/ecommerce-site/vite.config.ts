import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { paraglideVitePlugin } from '@inlang/paraglide-js';

export default defineConfig(({ command }) => ({
	plugins: [
		// Dev only: the build uses the output of `npm run paraglide` (run first by the build script).
		// The plugin's build-mode output broke the running dev server (AB-110).
		command === 'serve' &&
			paraglideVitePlugin({
				project: './project.inlang',
				outdir: './src/lib/paraglide',
				emitTsDeclarations: true,
				strategy: ['url', 'cookie', 'baseLocale']
			}),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Static build for the OVHcloud shared hosting (Startup plan). Build: `npm run build`, upload: `build/`.
			// strict: fail the build if a page is not prerendered, instead of shipping a broken route.
			adapter: adapter({ pages: 'build', assets: 'build', strict: true }),
			// /journal is French only, so English links to it 404 at prerender: warn instead of failing the build.
			prerender: { handleHttpError: 'warn' },

			// Hash mode: SvelteKit adds hashes for its own inline scripts and styles, so no 'unsafe-inline' scripts (AB-115).
			// style-src-attr keeps inline style attributes working (app.html, Svelte style: directives).
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					'style-src': ['self'],
					'style-src-attr': ['unsafe-inline'],
					'img-src': ['self', 'data:'],
					'font-src': ['self', 'data:'], // fontsource inlines small woff2 files as data: URIs
					'connect-src': ['self', 'https://geo.api.gouv.fr'],
					'base-uri': ['self'],
					'form-action': ['self'],
					'object-src': ['none'],
					'frame-ancestors': ['none']
				}
			}
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
}));
