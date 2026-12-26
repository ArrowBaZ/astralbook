import { error } from '@sveltejs/kit';
import { getLocale } from '#lib/paraglide/runtime.js';
import { isJournalLocale } from '#lib/locale-data.js';
import type { LayoutLoad } from './$types';

// The journal is French copy only (AB-1311): other languages get a 404, not French text.
export const load: LayoutLoad = () => {
	if (!isJournalLocale(getLocale())) error(404, 'Not found');
};
