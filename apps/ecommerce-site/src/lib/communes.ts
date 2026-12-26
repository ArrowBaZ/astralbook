// French commune lookup for the birth place field. Uses geo.api.gouv.fr (public, no key): the typed text is sent to that service.
export interface Commune {
	name: string;
	region: string; // département name, shown next to the commune
	label: string; // what the field shows once a commune is picked
	lat: number;
	lon: number;
}

// Used when nothing matches: Paris, the default the preview has always shown.
export const APPROXIMATE = { lat: 48.8566, lon: 2.3522 };

// Combining accents, the range that NFD splits accents into.
const ACCENTS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');

// Lower-case, no accents, spaces and hyphens equal: "saint etienne" matches "Saint-Étienne".
export function normalizeName(value: string): string {
	return value.normalize('NFD').replace(ACCENTS, '').toLowerCase().replace(/[-\s]+/g, ' ').trim();
}

export async function searchCommunes(query: string, signal?: AbortSignal): Promise<Commune[]> {
	const text = query.trim();
	if (text.length < 2) return [];
	const params = new URLSearchParams({ nom: text, fields: 'nom,centre,departement', boost: 'population', limit: '6' });
	const response = await fetch(`https://geo.api.gouv.fr/communes?${params}`, { signal });
	if (!response.ok) throw new Error(`geo.api.gouv.fr answered ${response.status}`);
	const data: unknown = await response.json();
	if (!Array.isArray(data)) return [];
	return data.flatMap((item): Commune[] => {
		const d = item as { nom?: unknown; centre?: { coordinates?: unknown }; departement?: { nom?: unknown } };
		const coords: unknown = d.centre?.coordinates;
		const pair = Array.isArray(coords) ? (coords as unknown[]) : [];
		const lon = pair[0];
		const lat = pair[1];
		if (typeof d.nom !== 'string' || typeof d.departement?.nom !== 'string' || typeof lat !== 'number' || typeof lon !== 'number') return [];
		return [{ name: d.nom, region: d.departement.nom, label: `${d.nom}, ${d.departement.nom}, France`, lat, lon }];
	});
}

// 48°51'24" N · 2°21'07" E, as the mock showed it.
function dms(value: number, positive: string, negative: string): string {
	const total = Math.round(Math.abs(value) * 3600); // whole seconds first, so 59.6" never prints as 60"
	const degrees = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const seconds = total % 60;
	return `${degrees}°${String(minutes).padStart(2, '0')}'${String(seconds).padStart(2, '0')}" ${value < 0 ? negative : positive}`;
}

export function formatCoordinates(lat: number, lon: number): string {
	return `${dms(lat, 'N', 'S')} · ${dms(lon, 'E', 'W')}`;
}
