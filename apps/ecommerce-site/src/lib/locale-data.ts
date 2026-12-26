// Locale rules for the storefront. Pure: no Paraglide import, so it runs in any test.
// URL rule (same as Paraglide's url strategy): the base locale has no prefix, every other locale is /<code>.
// Paraglide's generated locale list must match EU_LOCALES; src/i18n.spec.ts checks that.

// The 24 official EU languages (ISO 639-1), English as base.
export const EU_LOCALES = [
	'en', 'bg', 'cs', 'da', 'de', 'el', 'es', 'et', 'fi', 'fr', 'ga', 'hr',
	'hu', 'it', 'lt', 'lv', 'mt', 'nl', 'pl', 'pt', 'ro', 'sk', 'sl', 'sv'
] as const;

export type Locale = (typeof EU_LOCALES)[number];

export const BASE_LOCALE: Locale = 'en';

// Name of each language in that language, shown in the language switcher.
export const NATIVE_NAMES: Readonly<Record<Locale, string>> = {
	en: 'English', bg: 'Български', cs: 'Čeština', da: 'Dansk', de: 'Deutsch',
	el: 'Ελληνικά', es: 'Español', et: 'Eesti', fi: 'Suomi', fr: 'Français',
	ga: 'Gaeilge', hr: 'Hrvatski', hu: 'Magyar', it: 'Italiano', lt: 'Lietuvių',
	lv: 'Latviešu', mt: 'Malti', nl: 'Nederlands', pl: 'Polski', pt: 'Português',
	ro: 'Română', sk: 'Slovenčina', sl: 'Slovenščina', sv: 'Svenska'
};

// Set when a visitor picks a language, so that later visits to "/" go to the same language.
export const LOCALE_COOKIE = 'PARAGLIDE_LOCALE';

export function isLocale(value: unknown): value is Locale {
	return typeof value === 'string' && (EU_LOCALES as readonly string[]).includes(value);
}

// The first path segment, if it is a non-base locale prefix such as /fr or /de/...
export function localePrefixOf(pathname: string): Locale | undefined {
	const first = pathname.split('/')[1];
	return first && first !== BASE_LOCALE && isLocale(first) ? first : undefined;
}

// "/fr/a/b" -> "/a/b", "/fr" -> "/", "/a" -> "/a"
export function stripLocalePrefix(pathname: string): string {
	const prefix = localePrefixOf(pathname);
	if (!prefix) return pathname;
	const rest = pathname.slice(prefix.length + 1);
	return rest === '' ? '/' : rest;
}

// The URL path for a locale, for a route path without locale prefix.
export function localizePath(pathname: string, locale: Locale): string {
	const route = stripLocalePrefix(pathname);
	if (locale === BASE_LOCALE) return route;
	return route === '/' ? `/${locale}` : `/${locale}${route}`;
}

// Best supported language from an Accept-Language header, honouring q-values.
// Regional tags fall back to the language: "fr-BE" -> "fr". Returns undefined when nothing matches.
export function pickLocale(acceptLanguage: string | null | undefined): Locale | undefined {
	if (!acceptLanguage) return undefined;
	const ranked = acceptLanguage
		.split(',')
		.map((entry, index) => {
			const [tag, ...params] = entry.trim().split(';');
			const qParam = params.find((p) => p.trim().startsWith('q='));
			const q = qParam ? Number(qParam.trim().slice(2)) : 1;
			return { tag: tag.trim().toLowerCase(), q: Number.isNaN(q) ? 0 : q, index };
		})
		.filter((e) => e.tag && e.q > 0)
		.sort((a, b) => b.q - a.q || a.index - b.index);
	for (const { tag } of ranked) {
		const language = tag.split('-')[0];
		if (isLocale(language)) return language;
	}
	return undefined;
}

// The journal is French copy only (AB-1311): other languages get no journal pages, links or sitemap entries.
export const JOURNAL_LOCALES: readonly Locale[] = ['fr'];

export function isJournalLocale(locale: string): boolean {
	return (JOURNAL_LOCALES as readonly string[]).includes(locale);
}

// The languages a route exists in. Used for hreflang, the sitemap and the journal gate.
export function localesFor(pathname: string): readonly Locale[] {
	const route = stripLocalePrefix(pathname);
	return route === '/journal' || route.startsWith('/journal/') ? JOURNAL_LOCALES : EU_LOCALES;
}
