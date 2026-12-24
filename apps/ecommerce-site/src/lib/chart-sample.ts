// Sample chart and sample book text, taken from the Stitch mock ("Camille", 14 Oct 1994, 08:42, Paris).
// shortcut: positions are fixed sample values, the Swiss Ephemeris calculation is not wired yet (AB-302).
// shortcut: book excerpts are French sample copy, not localised; the printed book text comes from the editorial team.
import { signKey } from './astro.js';
import type { SignKey } from './zodiac.js';

export type PlanetId = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter';

export interface Planet {
	id: PlanetId;
	symbol: string; // astrological glyph printed on the wheel
	longitude: number;
}

export const SAMPLE_CHART: {
	ascendant: number;
	cusps: readonly number[];
	planets: readonly Planet[];
	elements: { water: number; air: number; earth: number; fire: number };
} = {
	ascendant: 224.87, // Scorpio 14°52'
	// Cusps of houses I to XII, opposite pairs consistent (I/VII, II/VIII, ...). cusps[0] is the Ascendant.
	cusps: [224.87, 256.17, 290.08, 339.63, 3.23, 38.68, 44.87, 76.17, 110.08, 159.63, 183.23, 218.68],
	planets: [
		{ id: 'sun', symbol: '☉', longitude: 201.07 }, // Libra 21°04'
		{ id: 'moon', symbol: '☽', longitude: 339.63 }, // Pisces 09°38'
		{ id: 'mercury', symbol: '☿', longitude: 214.32 }, // Scorpio 04°19'
		{ id: 'venus', symbol: '♀', longitude: 228.73 }, // Scorpio 18°44'
		{ id: 'mars', symbol: '♂', longitude: 131.12 }, // Leo 11°07'
		{ id: 'jupiter', symbol: '♃', longitude: 229.87 } // Scorpio 19°52'
	],
	// Share of the four elements, in percent.
	elements: { water: 45, air: 25, earth: 20, fire: 10 }
};

export interface HouseText {
	title: string;
	excerpt: string;
	page: number;
}

// One excerpt per house, shown in the preview and in the book. Index 0 is house I.
export const HOUSE_TEXTS: readonly HouseText[] = [
	{
		title: 'Le seuil du monde et la posture intérieure',
		excerpt:
			"Avec l'Ascendant en Scorpion, vous abordez chaque rencontre avec une attention silencieuse et pénétrante. Là où d'autres se dispersent, vous percevez d'emblée l'essentiel, la nuance cachée, la sincérité d'un geste.",
		page: 64
	},
	{
		title: 'Ce qui vous ancre et ce que vous cultivez',
		excerpt:
			'Votre rapport à la matière cherche le sens et la liberté. Vous construisez votre sécurité sur des savoirs durables, des voyages et des projets qui élargissent votre horizon.',
		page: 76
	},
	{
		title: 'La précision du mot juste',
		excerpt:
			'Votre pensée est structurée, patiente et exigeante. Vous préférez le silence réfléchi aux paroles hâtives, et vos écrits portent toujours une clarté architecturale.',
		page: 88
	},
	{
		title: 'La mémoire intime et le sanctuaire',
		excerpt:
			"La Lune en Poissons dans votre quatrième maison fait de votre foyer un refuge poétique. Vos racines se nourrissent de calme, d'art et d'une grande fidélité affective.",
		page: 102
	},
	{
		title: "L'élan créateur et le jeu",
		excerpt:
			"Dans le domaine de la création, vous retrouvez une spontanéité vive et directe. Créer est pour vous un acte d'affirmation joyeuse.",
		page: 116
	},
	{
		title: "L'artisanat des jours ordinaires",
		excerpt:
			'Votre équilibre quotidien repose sur la beauté des gestes simples, la régularité et le soin apporté aux matières tangibles.',
		page: 128
	},
	{
		title: "L'autre comme miroir de sérénité",
		excerpt:
			"Face à l'intensité de votre Ascendant Scorpion, vous recherchez dans vos alliances une présence stable, sensuelle et apaisante.",
		page: 142
	},
	{
		title: 'Comprendre les passages profonds',
		excerpt:
			"Vous traversez les transformations de l'existence par la lucidité et la mise en mots. Nommer ce qui change vous permet de l'apprivoiser.",
		page: 156
	},
	{
		title: "La quête de sens et d'appartenance",
		excerpt:
			'Vos convictions s’enracinent dans l’histoire, la transmission et les cultures qui honorent la mémoire humaine.',
		page: 170
	},
	{
		title: 'Votre trace dans la cité',
		excerpt:
			'Votre vocation appelle une œuvre personnelle et rayonnante, où vous pouvez signer de votre nom ce que vous bâtissez avec cœur.',
		page: 184
	},
	{
		title: "L'harmonie des cercles choisis",
		excerpt:
			'Avec le Soleil en Maison XI, vos amitiés et vos engagements collectifs sont le lieu privilégié de votre rayonnement.',
		page: 198
	},
	{
		title: 'Le silence fertile',
		excerpt:
			"Mercure en Maison XII vous dote d'une intuition fine et d'une vie intérieure riche, propice à l'écriture et à la contemplation.",
		page: 212
	}
];

// Sign of the cusp of house index + 1, for the house coordinates line.
export function cuspSign(index: number): SignKey {
	return signKey(SAMPLE_CHART.cusps[index]);
}
