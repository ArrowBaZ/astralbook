// Saves the birth form in the browser, so a visitor can close the tab and come back.
// Storage is untrusted input: loadDraft checks every field and drops anything it does not expect.
import { isLocale } from './locale-data.js';
import type { BirthInput } from './birth-data.js';

export const DRAFT_KEY = 'astralbook.birthDraft.v1';

export interface KeyValueStore {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
}

export function saveDraft(store: KeyValueStore, draft: BirthInput): void {
	store.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function loadDraft(store: KeyValueStore): Partial<BirthInput> | undefined {
	const raw = store.getItem(DRAFT_KEY);
	if (!raw) return undefined;
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return undefined;
	}
	if (typeof parsed !== 'object' || parsed === null) return undefined;
	const d = parsed as Record<string, unknown>;
	const str = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : undefined);
	const coord = (v: unknown, limit: number) => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= limit ? v : undefined);
	const draft: Partial<BirthInput> = {
		firstName: str(d.firstName, 60),
		dedication: str(d.dedication, 200),
		birthDate: str(d.birthDate, 10),
		birthTime: str(d.birthTime, 5),
		timeUnknown: typeof d.timeUnknown === 'boolean' ? d.timeUnknown : undefined,
		birthPlace: str(d.birthPlace, 120),
		birthLat: coord(d.birthLat, 90),
		birthLon: coord(d.birthLon, 180),
		bookLanguage: isLocale(d.bookLanguage) ? d.bookLanguage : undefined
	};
	return Object.fromEntries(Object.entries(draft).filter(([, v]) => v !== undefined)) ;
}
