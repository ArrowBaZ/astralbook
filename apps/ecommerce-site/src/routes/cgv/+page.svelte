<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
</script>

<Seo title={`Conditions générales de vente — ${m.site_title()}`} description={m.footer_tagline()} />

<!-- shortcut: French only, withdrawal section validated by the lawyer; highlighted items are still to be written and reviewed before launch. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<main class="container page">
	<h1>Conditions générales de vente</h1>

	<section>
		<h2>1. Vendeur</h2>
		<p>
			Les présentes conditions s'appliquent aux commandes passées sur le site Éditions Célestes, édité par ARROWBAZ SOFTWARE DEVELOPPEMENT, SAS, siège social 4 Chemin des Châtaigniers, 38560 Champ-sur-Drac, France,
			immatriculée au RCS de Grenoble. Contact : <a href="mailto:contact@editionscelestes.com">contact@editionscelestes.com</a>.
		</p>
	</section>

	<section>
		<h2>2. Produit</h2>
		<p>
			Le produit est un livre imprimé sur mesure. Son contenu (textes et pages) est généré à partir des données de naissance que vous fournissez, notamment le prénom, la date, l'heure et le lieu de naissance, et d'une dédicace si vous en saisissez une.
		</p>
		<p>Vous confirmez l'exactitude de ces données avant de payer.</p>
	</section>

	<section id="retractation">
		<h2>3. Droit de rétractation</h2>
		<p>
			<strong>Le droit de rétractation ne s'applique pas à ce livre.</strong> En application de l'article L221-28 3° du Code de la consommation, ce droit est exclu pour les biens confectionnés selon les spécifications du consommateur ou nettement personnalisés.
			Votre livre est réalisé à partir de vos données de naissance : il est donc personnalisé et ne peut être retourné au titre d'une rétractation.
		</p>
		<p>
			Cette exclusion ne limite pas vos autres droits : la garantie légale de conformité (articles L217-4 et suivants du Code de la consommation) s'applique, notamment en cas de défaut d'impression ou d'erreur sur le produit livré. Pour toute réclamation, écrivez-nous à <a href="mailto:contact@editionscelestes.com">contact@editionscelestes.com</a>.
		</p>
		<p class="todo">[Texte complet des modalités de réclamation et de garantie : à valider par l'avocat.]</p>
	</section>

	<section>
		<h2>4. Prix et paiement</h2>
		<p class="todo">[Prix TTC par édition, TVA et frais de livraison par pays : à compléter avec la validation comptable (AB-004, AB-705).]</p>
		<p>Le paiement est traité par Mollie, sur sa page sécurisée. Éditions Célestes ne reçoit ni ne conserve les coordonnées bancaires.</p>
	</section>

	<section>
		<h2>5. Livraison</h2>
		<p class="todo">[Délais de production et de livraison, transporteurs, zones desservies : à compléter.]</p>
	</section>

	<section>
		<h2>6. Données personnelles</h2>
		<p>Les données de naissance sont traitées selon la politique indiquée dans les <a href="/mentions-legales#donnees">mentions légales</a>.</p>
	</section>

	<section>
		<h2>7. Médiation et droit applicable</h2>
		<p>
			En cas de litige de consommation, vous pouvez recourir gratuitement au médiateur indiqué dans les <a href="/mentions-legales">mentions légales</a>.
			Le droit français s'applique.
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

	.todo {
		padding: 0 4px;
		background: var(--color-highlight);
		border-radius: 3px;
	}
</style>
