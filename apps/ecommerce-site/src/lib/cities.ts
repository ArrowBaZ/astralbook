// Birth-place suggestions for the autocomplete. shortcut: three cities only, a geocoder replaces this list later.
export interface City {
	label: string;
	coordinates: string; // shown as typed in the mock, in JetBrains Mono
	utc: string;
}

export const CITIES: readonly City[] = [
	{ label: 'Paris, Île-de-France, France', coordinates: `48°51'24" N · 2°21'07" E`, utc: 'UTC+1' },
	{ label: 'Lyon, Auvergne-Rhône-Alpes, France', coordinates: `45°45'50" N · 4°50'08" E`, utc: 'UTC+1' },
	{ label: 'Genève, Suisse', coordinates: `46°12'15" N · 6°08'35" E`, utc: 'UTC+1' }
];

export function findCity(place: string): City | undefined {
	const needle = place.trim().toLowerCase();
	return CITIES.find((city) => city.label.toLowerCase() === needle);
}
