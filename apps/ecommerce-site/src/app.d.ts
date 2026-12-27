// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			// Public origin for canonical URLs (from PUBLIC_SITE_URL, see +layout.server.ts)
			siteOrigin: string;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
