// Editorial content for Le Journal: one chronicle per sign, from the Stitch design "Le Journal" and "Article · Signe du Jour".
// shortcut: the chronicles are French copy only, and the sky values are sample positions for EDITION_DATE. Nothing is calculated
//   until the ephemeris is wired (AB-301, AB-303). Translate the copy before launching in other languages.
// shortcut: reading time is estimated from the word count, not measured.
import { ZODIAC_SIGNS, type SignKey } from './zodiac.js';

export const EDITION_DATE = '2026-12-22';
export type Element = 'fire' | 'earth' | 'air' | 'water';
export type SkyPlanet = 'sun' | 'moon' | 'mercury' | 'venus';

export interface JournalSign {
	slug: string;
	key: SignKey;
	dates: string;
	element: Element;
	title: string;
	lead: string;
	climate: string;
	quote: string;
	links: string;
	tip: string;
}

// Positions for EDITION_DATE at 12:00 UTC, as ecliptic longitudes (0 = 0° Aries).
export const SKY: readonly { planet: SkyPlanet; longitude: number }[] = [
	{ planet: 'sun', longitude: 270.9 }, // Capricorn 00°54'
	{ planet: 'moon', longitude: 44.35 }, // Taurus 14°21'
	{ planet: 'mercury', longitude: 259.13 }, // Sagittarius 19°08'
	{ planet: 'venus', longitude: 308.7 } // Aquarius 08°42'
];

export const FEATURED_SLUG = 'capricorne';

export const JOURNAL_SIGNS: readonly JournalSign[] = [
	{
		slug: 'belier',
		key: ZODIAC_SIGNS[0].key,
		dates: '21 mars – 19 avr.',
		element: 'fire',
		title: "Canalisations d'hiver et élan mesuré",
		lead: "Le carré solaire vous demande de transformer votre impatience en stratégie patiente : une décision posée aujourd'hui portera ses fruits tout l'hiver.",
		climate:
			"L'entrée du Soleil en Capricorne éclaire votre secteur de vocation. Plutôt que de multiplier les départs, concentrez votre énergie sur un seul chantier prioritaire.",
		quote: "« La force véritable sait attendre l'heure juste pour s'élancer. »",
		links:
			'Dans vos échanges, la clarté directe reste votre meilleur atout, à condition d\'écouter le rythme de vos interlocuteurs.',
		tip: 'Choisissez une seule tâche décisive à achever avant 17 heures.'
	},
	{
		slug: 'taureau',
		key: ZODIAC_SIGNS[1].key,
		dates: '20 avr. – 20 mai',
		element: 'earth',
		title: 'La clarté des matières tangibles',
		lead: "Avec la Lune dans votre signe en trigone au Soleil, votre intuition pratique est d'une justesse rare pour conclure un accord ou aménager votre foyer.",
		climate:
			"Ce mardi offre une stabilité rare : vos sens et votre jugement avancent au même pas. Tout ce qui touche aux objets durables ou au confort quotidien est favorisé.",
		quote: "« Le calme matériel est le premier berceau de la liberté d'esprit. »",
		links:
			'Vos proches apprécient votre présence rassurante et votre capacité à simplifier les situations complexes.',
		tip: "Prenez le temps d'un repas préparé avec soin, loin des écrans."
	},
	{
		slug: 'gemeaux',
		key: ZODIAC_SIGNS[2].key,
		dates: '21 mai – 20 juin',
		element: 'air',
		title: "L'art de trier l'essentiel du bruit",
		lead: 'Mercure en face de votre signe éclaire vos échanges : privilégiez une conversation approfondie en tête-à-tête plutôt que dix messages dispersés.',
		climate:
			"Votre curiosité naturelle est stimulée, mais le ciel d'hiver vous invite à ralentir le tempo pour laisser mûrir une idée importante.",
		quote: "« Un mot juste pèse davantage que cent phrases pressées. »",
		links: "Un dialogue sincère avec un partenaire ou un ami proche dissipe un léger malentendu.",
		tip: "Notez vos trois lectures ou projets prioritaires pour la fin d'année."
	},
	{
		slug: 'cancer',
		key: ZODIAC_SIGNS[3].key,
		dates: '21 juin – 22 juil.',
		element: 'water',
		title: 'Le miroir des alliances sincères',
		lead: "Le Soleil dans votre signe opposé met en lumière la qualité de vos engagements : écoutez ce que l'autre exprime entre les lignes.",
		climate:
			'La Lune en Taureau soutient vos amitiés et vos projets collectifs. Vous vous sentez entouré par des personnes fiables et attentives.',
		quote: "« L'écoute silencieuse est souvent la plus haute forme d'hospitalité. »",
		links: "Prenez soin de vos frontières émotionnelles sans vous fermer à une marque d'affection inattendue.",
		tip: "Envoyez une courte lettre ou un message attentif à quelqu'un que vous admirez."
	},
	{
		slug: 'lion',
		key: ZODIAC_SIGNS[4].key,
		dates: '23 juil. – 22 août',
		element: 'fire',
		title: 'La noblesse du travail bien fait',
		lead: "Aujourd'hui, votre rayonnement passe par la discrétion et le soin du détail. Un geste attentif envers un proche marquera durablement les esprits.",
		climate:
			'Le Soleil en Capricorne vous invite à structurer votre quotidien avec élégance. La régularité devient votre meilleure alliée.',
		quote: '« La maîtrise se reconnaît à la qualité des gestes que personne ne remarque. »',
		links: 'Sur le plan affectif, la générosité simple vaut mieux que les grandes démonstrations.',
		tip: 'Rangez et préparez votre espace de travail pour aborder la fin de semaine sereinement.'
	},
	{
		slug: 'vierge',
		key: ZODIAC_SIGNS[5].key,
		dates: '23 août – 22 sept.',
		element: 'earth',
		title: 'Un grand trigone de Terre favorable',
		lead: "Soleil et Lune forment un axe harmonieux avec votre signe : c'est le moment idéal pour écrire, planifier et donner une forme concrète à une idée chère.",
		climate:
			"Votre esprit analytique trouve aujourd'hui une fluidité apaisée. Vous avancez sans friction dans vos dossiers et vos préparatifs.",
		quote: "« L'ordre véritable libère l'imagination au lieu de la contraindre. »",
		links: 'Autorisez-vous un moment de création pure, sans chercher la perfection immédiate.',
		tip: "Esquissez sur papier un projet personnel qui vous tient à cœur depuis l'automne."
	},
	{
		slug: 'balance',
		key: ZODIAC_SIGNS[6].key,
		dates: '23 sept. – 22 oct.',
		element: 'air',
		title: 'Retrouver la mesure dans votre refuge',
		lead: 'Vénus en Verseau allège votre climat affectif tandis que le Soleil vous invite à préserver des plages de calme chez vous avant les fêtes.',
		climate:
			"Votre sens esthétique est particulièrement vif aujourd'hui : une lumière douce, un livre ou une musique choisie suffisent à rééquilibrer votre journée.",
		quote: "« L'harmonie commence lorsque l'on cesse de vouloir plaire à tous. »",
		links: "En amour ou en amitié, la légèreté et l'humour ouvrent toutes les portes.",
		tip: 'Offrez-vous une heure de lecture sans interruption en fin de journée.'
	},
	{
		slug: 'scorpion',
		key: ZODIAC_SIGNS[7].key,
		dates: '23 oct. – 21 nov.',
		element: 'water',
		title: 'La justesse des mots non dits',
		lead: "Face à la Lune en Taureau, vos relations demandent de la simplicité : laissez tomber les sous-entendus et privilégiez la présence tranquille.",
		climate:
			"Votre intensité naturelle gagne à s'exprimer avec sobriété aujourd'hui. Un échange calme révèle la solidité d'un lien.",
		quote: "« La profondeur n'a pas besoin d'élever la voix pour être entendue. »",
		links: "Évitez de sur-interpréter un silence : chacun traverse cette fin d'année à son propre rythme.",
		tip: 'Marchez vingt minutes en plein air pour aérer vos pensées.'
	},
	{
		slug: 'sagittaire',
		key: ZODIAC_SIGNS[8].key,
		dates: '22 nov. – 21 déc.',
		element: 'fire',
		title: "Après l'élan, l'ancrage durable",
		lead: "Mercure séjourne encore dans votre signe : profitez de cette lucidité pour noter vos intuitions avant que l'agitation de fin d'année ne prenne le dessus.",
		climate:
			"Le Soleil vient de quitter votre signe pour entrer en Capricorne : il est temps de transformer vos grandes visions en étapes concrètes.",
		quote: "« L'horizon reste vaste même lorsque l'on regarde où l'on pose le pied. »",
		links: 'Vos échanges sont vifs et enthousiastes ; veillez simplement à ne pas promettre plus que votre agenda ne le permet.',
		tip: 'Faites le point sur un budget ou un projet de voyage pour le printemps.'
	},
	{
		slug: 'capricorne',
		key: ZODIAC_SIGNS[9].key,
		dates: '22 déc. – 19 jan.',
		element: 'earth',
		title: "La patience des sommets d'hiver",
		lead: "Alors que le Soleil entre dans les premiers degrés du Capricorne et que la Lune stabilise le Taureau, votre saison s'ouvre sous le signe d'une clarté tranquille.",
		climate:
			"Au lendemain du solstice, la lumière ne cherche plus à convaincre : elle s'installe avec sobriété. Ce mardi 22 décembre, le Soleil entre dans les premiers degrés du Capricorne, en trigone à la Lune en Taureau. Vous ressentez moins le besoin de prouver votre valeur que celui de bâtir des fondations qui résistent au temps.",
		quote: "« Ce qui est construit sans hâte conserve sa forme lorsque les saisons tournent. »",
		links:
			"Sur le plan relationnel, Vénus en Verseau vous invite à accueillir l'imprévu avec douceur. Une conversation sobre, autour d'un thé ou d'une marche hivernale, éclairera mieux une situation qu'un long échange de messages.",
		tip: "Consacrez vingt minutes ce soir à noter un objectif pour le premier trimestre 2027, sans chercher à en résoudre tous les détails dès aujourd'hui."
	},
	{
		slug: 'verseau',
		key: ZODIAC_SIGNS[10].key,
		dates: '20 jan. – 18 fév.',
		element: 'air',
		title: 'Une grâce inattendue dans le lien',
		lead: 'Vénus dans votre signe vous offre un magnétisme singulier et léger : osez proposer une rencontre ou une idée hors des sentiers habituels.',
		climate:
			'Tandis que le Soleil invite au retrait hivernal, Vénus vous garde ouvert aux affinités nouvelles et aux conversations inspirantes.',
		quote: "« La liberté la plus douce est celle qui n'a pas besoin de s'opposer pour exister. »",
		links: 'Un projet artistique ou collectif prend une tournure prometteuse grâce à un regard neuf.',
		tip: "Prenez des nouvelles d'un ami lointain dont l'esprit vous stimule."
	},
	{
		slug: 'poissons',
		key: ZODIAC_SIGNS[11].key,
		dates: '19 fév. – 20 mars',
		element: 'water',
		title: "Le refuge fécond de l'imagination",
		lead: 'Le sextile lunaire adoucit votre sensibilité et rend vos lectures, vos rêves et vos gestes créatifs particulièrement inspirés ce mardi.',
		climate:
			"Vous captez avec finesse l'atmosphère des lieux et des personnes. Protégez ce calme intérieur en évitant les environnements trop bruyants.",
		quote: "« Ce qui mûrit dans le silence finit toujours par trouver sa forme juste. »",
		links: "Un geste bienveillant reçu aujourd'hui vous confirme que vous êtes à votre place.",
		tip: 'Gardez un carnet près de vous pour recueillir les images et idées de la soirée.'
	}
];

export function journalSign(slug: string): JournalSign | undefined {
	return JOURNAL_SIGNS.find((sign) => sign.slug === slug);
}

// Slug of the sign before or after, wrapping around the zodiac.
export function neighbourSlug(slug: string, step: 1 | -1): string {
	const index = JOURNAL_SIGNS.findIndex((sign) => sign.slug === slug);
	return JOURNAL_SIGNS[(index + step + JOURNAL_SIGNS.length) % JOURNAL_SIGNS.length].slug;
}

// Rough reading time, about 200 words a minute.
export function readingMinutes(sign: JournalSign): number {
	const words = [sign.lead, sign.climate, sign.quote, sign.links, sign.tip].join(' ').split(/\s+/).length;
	return Math.max(2, Math.round(words / 200));
}

