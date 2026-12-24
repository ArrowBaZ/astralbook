// Localised sign names. A typed map, so a missing sign fails the build instead of printing undefined.
import { m } from '#lib/paraglide/messages.js';
import type { SignKey } from '#lib/zodiac.js';

const NAMES: Record<SignKey, () => string> = {
	aries: () => m.zodiac_aries(),
	taurus: () => m.zodiac_taurus(),
	gemini: () => m.zodiac_gemini(),
	cancer: () => m.zodiac_cancer(),
	leo: () => m.zodiac_leo(),
	virgo: () => m.zodiac_virgo(),
	libra: () => m.zodiac_libra(),
	scorpio: () => m.zodiac_scorpio(),
	sagittarius: () => m.zodiac_sagittarius(),
	capricorn: () => m.zodiac_capricorn(),
	aquarius: () => m.zodiac_aquarius(),
	pisces: () => m.zodiac_pisces()
};

export function signName(key: SignKey): string {
	return NAMES[key]();
}
