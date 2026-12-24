import { error } from '@sveltejs/kit';
import { journalSign } from '#lib/journal.js';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const sign = journalSign(params.sign);
	if (!sign) error(404, 'Not found');
	return { sign };
};
