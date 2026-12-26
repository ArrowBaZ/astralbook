import { describe, expect, it } from 'vitest';
import { birthDateFrom, daysInMonth, isBirthComplete, validateBirth, type BirthInput } from '#lib/birth-data.js';
import { DRAFT_KEY, loadDraft, saveDraft, type KeyValueStore } from '#lib/draft.js';

const TODAY = new Date('2026-12-22T12:00:00Z');
const valid: BirthInput = {
	firstName: 'Ana',
	dedication: '',
	birthDate: '1990-06-15',
	birthTime: '14:30',
	timeUnknown: false,
	birthPlace: 'Lyon, France',
	bookLanguage: 'fr'
};

function memoryStore(initial: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } {
	const data = { ...initial };
	return {
		data,
		getItem: (k) => data[k] ?? null,
		setItem: (k, v) => {
			data[k] = v;
		}
	};
}

describe('birth date selects', () => {
	it('builds YYYY-MM-DD only once day, month and year are all picked', () => {
		expect(birthDateFrom('1994', '10', '14')).toBe('1994-10-14');
		expect(birthDateFrom('1994', '2', '3')).toBe('1994-02-03');
		expect(birthDateFrom('1994', '', '14')).toBe('');
		expect(birthDateFrom('', '10', '14')).toBe('');
	});

	it('knows the length of each month, including leap years', () => {
		expect(daysInMonth(2023, 2)).toBe(28);
		expect(daysInMonth(2024, 2)).toBe(29);
		expect(daysInMonth(1900, 2)).toBe(28);
		expect(daysInMonth(2026, 12)).toBe(31);
		expect(daysInMonth(2026, 4)).toBe(30);
	});
});

describe('validateBirth', () => {
	it('accepts a complete form', () => {
		expect(validateBirth(valid, TODAY)).toEqual({});
		expect(isBirthComplete(valid, TODAY)).toBe(true);
	});

	it('rejects a date that does not exist', () => {
		expect(validateBirth({ ...valid, birthDate: '1990-02-30' }, TODAY)).toEqual({ birthDate: 'date_invalid' });
		expect(validateBirth({ ...valid, birthDate: '' }, TODAY)).toEqual({ birthDate: 'date_invalid' });
	});

	it('rejects future dates and dates before 1900', () => {
		expect(validateBirth({ ...valid, birthDate: '2027-01-01' }, TODAY)).toEqual({ birthDate: 'date_future' });
		expect(validateBirth({ ...valid, birthDate: '1899-12-31' }, TODAY)).toEqual({ birthDate: 'date_too_old' });
	});

	it('accepts today as a birth date', () => {
		expect(validateBirth({ ...valid, birthDate: '2026-12-22' }, TODAY)).toEqual({});
	});

	it('requires a valid time unless the time is unknown', () => {
		expect(validateBirth({ ...valid, birthTime: '24:00' }, TODAY)).toEqual({ birthTime: 'time_invalid' });
		expect(validateBirth({ ...valid, birthTime: '' }, TODAY)).toEqual({ birthTime: 'time_invalid' });
		expect(validateBirth({ ...valid, birthTime: '', timeUnknown: true }, TODAY)).toEqual({});
	});

	it('requires a first name and a birth place, trimmed', () => {
		expect(validateBirth({ ...valid, firstName: '   ', birthPlace: '' }, TODAY)).toEqual({
			firstName: 'first_name_missing',
			birthPlace: 'place_missing'
		});
	});
});

describe('draft storage', () => {
	it('round-trips a draft', () => {
		const store = memoryStore();
		saveDraft(store, valid);
		expect(loadDraft(store)).toEqual(valid);
	});

	it('returns undefined for missing or broken data', () => {
		expect(loadDraft(memoryStore())).toBeUndefined();
		expect(loadDraft(memoryStore({ [DRAFT_KEY]: '{not json' }))).toBeUndefined();
		expect(loadDraft(memoryStore({ [DRAFT_KEY]: '"text"' }))).toBeUndefined();
	});

	it('drops fields of the wrong type and unknown book languages', () => {
		const store = memoryStore({
			[DRAFT_KEY]: JSON.stringify({ firstName: 42, birthPlace: 'Oslo', bookLanguage: 'no', timeUnknown: 'yes', extra: 1 })
		});
		expect(loadDraft(store)).toEqual({ birthPlace: 'Oslo' });
	});

	it('drops values longer than the form allows', () => {
		const store = memoryStore({ [DRAFT_KEY]: JSON.stringify({ firstName: 'x'.repeat(61), birthPlace: 'Oslo' }) });
		expect(loadDraft(store)).toEqual({ birthPlace: 'Oslo' });
	});
});
