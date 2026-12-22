// Birth details for the chart. Pure: the "today" date is passed in, so tests are stable.
import type { Locale } from './locale-data.js';

export interface BirthInput {
	firstName: string;
	dedication: string;
	birthDate: string; // YYYY-MM-DD, as <input type="date"> gives it
	birthTime: string; // HH:MM, as <input type="time"> gives it; ignored when timeUnknown
	timeUnknown: boolean;
	birthPlace: string;
	bookLanguage: Locale;
}

export type BirthField = 'firstName' | 'birthDate' | 'birthTime' | 'birthPlace';
export type BirthError = 'first_name_missing' | 'date_invalid' | 'date_future' | 'date_too_old' | 'time_invalid' | 'place_missing';
export type BirthErrors = Partial<Record<BirthField, BirthError>>;

const MIN_YEAR = 1900; // earlier dates need a different ephemeris path (see AB-302)
const MAX_NAME = 60;
const MAX_PLACE = 120;
const MAX_DEDICATION = 200;

function isRealDate(value: string): boolean {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!match) return false;
	const [y, mo, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
	const date = new Date(Date.UTC(y, mo - 1, d));
	return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

// Returns one error per field that is wrong. An empty object means the form can continue.
export function validateBirth(input: BirthInput, today: Date = new Date()): BirthErrors {
	const errors: BirthErrors = {};
	const name = input.firstName.trim();
	if (!name || name.length > MAX_NAME) errors.firstName = 'first_name_missing';

	if (!isRealDate(input.birthDate)) {
		errors.birthDate = 'date_invalid';
	} else if (Number(input.birthDate.slice(0, 4)) < MIN_YEAR) {
		errors.birthDate = 'date_too_old';
	} else if (input.birthDate > today.toISOString().slice(0, 10)) {
		errors.birthDate = 'date_future';
	}

	if (!input.timeUnknown && !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.birthTime)) {
		errors.birthTime = 'time_invalid';
	}

	const place = input.birthPlace.trim();
	if (!place || place.length > MAX_PLACE) errors.birthPlace = 'place_missing';
	return errors;
}

export function isBirthComplete(input: BirthInput, today?: Date): boolean {
	return Object.keys(validateBirth(input, today)).length === 0 && input.dedication.length <= MAX_DEDICATION;
}
