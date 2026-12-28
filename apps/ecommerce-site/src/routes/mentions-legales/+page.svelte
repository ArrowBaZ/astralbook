<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
</script>

<Seo title={`Mentions légales — ${m.site_title()}`} description={m.footer_tagline()} />

<!-- shortcut: French only, drafted from the company registry extract. Highlighted items are placeholders to fill before launch; the lawyer reviews the whole text. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container page">
	<h1>Mentions légales</h1>

	<section>
		<h2>Éditeur du site</h2>
		<p>
			Le site Éditions Célestes est édité par <strong>ARROWBAZ SOFTWARE DEVELOPPEMENT</strong>, société par actions simplifiée
			au capital de 2 000 euros.
		</p>
		<ul>
			<li>Siège social : 4 Chemin des Châtaigniers, 38560 Champ-sur-Drac, France</li>
			<li>SIREN : 952 850 980 · SIRET du siège : 952 850 980 00014</li>
			<li>Immatriculée au Registre du commerce et des sociétés de Grenoble, le 25 mai 2023</li>
			<li>Numéro de TVA intracommunautaire : FR06952850980</li>
			<li>Activité : programmation informatique (code APE/NAF 6201Z)</li>
			<li>Directeur de la publication : Fabien Plart, dirigeant</li>
			<li>Contact : <a href="mailto:contact@editionscelestes.com">contact@editionscelestes.com</a></li>
		</ul>
	</section>

	<section>
		<h2>Hébergement</h2>
		<p>
			Le site est hébergé par OVH SAS, 2 rue Kellermann, 59100 Roubaix, France. Les serveurs sont dans le centre de données OVHcloud de Gravelines (59), en France.
		</p>
		<p>
			Les données de commande sont stockées au sein de l'Union européenne. Le détail des sous-traitants figure dans la politique de confidentialité.
		</p>
	</section>

	<section>
		<h2>Propriété intellectuelle</h2>
		<p>
			L'ensemble des textes, images, mises en page et chroniques du Journal sont la propriété de l'éditeur, sauf mention contraire.
			Toute reproduction sans autorisation écrite préalable est interdite.
		</p>
	</section>

	<section id="donnees">
		<h2>Données personnelles</h2>
		<p>
			Les données de naissance saisies pour établir un thème astral servent uniquement à la commande concernée
			et sont supprimées dès que notre imprimeur confirme la réception de la commande, et au plus tard 30 jours après le paiement. La facture ne mentionne ni votre date, ni votre lieu, ni votre heure de naissance. La politique de confidentialité, qui détaille vos droits,
			<span class="todo">[page à publier, en attente de validation juridique]</span>.
				Pour exercer vos droits d'accès, de rectification et d'effacement, voir le site de la <a href="https://www.cnil.fr/vos-droits/exercer-vos-droits/" rel="external">CNIL</a>.
		</p>
	</section>

	<section>
		<h2>Médiation de la consommation</h2>
		<p>
			En cas de litige de consommation, vous pouvez recourir gratuitement à un médiateur :
			<span class="todo">[nom, adresse et site du médiateur à compléter]</span>.
				Les médiateurs référencés sont listés sur <a href="https://www.economie.gouv.fr/mediation-conso/vous-etes-un-consommateur/quel-mediateur-saisir" rel="external">economie.gouv.fr</a>.
			</p>
			<p>
				Pour les règles générales (délais, droits, recours), voir <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F10485" rel="external">service-public.fr</a>.
			</p>
	</section>

	<section>
		<h2>Conditions de vente</h2>
		<p>
			Les conditions générales de vente, dont le droit de rétractation, sont disponibles sur la page <a href="/cgv">Conditions générales de vente</a>.
		</p>
	</section>

	<section>
		<h2>Avertissement</h2>
		<p>
			L'astrologie est proposée comme réflexion et divertissement. Elle ne constitue pas un avis médical, juridique ou financier.
		</p>
	</section>
</main>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.page {
		display: grid;
		gap: var(--space-xl);
		padding-block: var(--space-2xl);
		max-width: 760px;
	}

	.page h1 {
		font-size: 40px;
	}

	.page section {
		display: grid;
		gap: var(--space-sm);
	}

	.page h2 {
		font-size: 22px;
	}

	.page ul {
		padding-left: var(--space-lg);
		margin: 0;
		display: grid;
		gap: var(--space-xs);
	}

	.todo {
		padding: 0 4px;
		background: var(--color-highlight);
		border-radius: 3px;
	}
</style>
