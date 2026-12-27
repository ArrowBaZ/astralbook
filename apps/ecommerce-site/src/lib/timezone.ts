// UTC offset of Paris on the birth date (summer time included), read from the browser's time zone database.
const formatter = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', timeZoneName: 'shortOffset' });

// Offset in minutes at an instant, e.g. +120 for GMT+2.
export function parisOffsetMinutes(at: Date): number {
	const name = formatter.formatToParts(at).find((part) => part.type === 'timeZoneName')?.value ?? 'GMT';
	const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name);
	if (!match) return 0;
	const minutes = Number(match[2]) * 60 + Number(match[3] ?? 0);
	return match[1] === '-' ? -minutes : minutes;
}

// "UTC+1" or "UTC+2" for a birth date and time (noon when the time is unknown). Empty when the date or time is not complete yet.
export function parisUtcLabel(birthDate: string, birthTime: string, timeUnknown: boolean): string {
	const [y, mo, d] = birthDate.split('-').map(Number);
	const [h, mi] = timeUnknown ? [12, 0] : birthTime.split(':').map(Number);
	if (![y, mo, d, h, mi].every(Number.isFinite)) return '';
	// The wall-clock time read as UTC, then corrected by the offset at that instant (a second pass handles the switch hour).
	const wall = Date.UTC(y, mo - 1, d, h, mi);
	const first = parisOffsetMinutes(new Date(wall));
	const offset = parisOffsetMinutes(new Date(wall - first * 60000));
	const abs = Math.abs(offset);
	const sign = offset < 0 ? '-' : '+';
	const minutes = abs % 60 ? `:${String(abs % 60).padStart(2, '0')}` : '';
	return `UTC${sign}${Math.floor(abs / 60)}${minutes}`;
}
