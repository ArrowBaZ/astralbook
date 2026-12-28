<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';

	// Mollie redirects here after payment. The order is confirmed by the webhook, not by this page.
	// shortcut: only French and English copy for now; other languages fall back to English, add translations before launch.
	const copy = {
		en: { title: 'Thank you', text: 'Your payment was received. A confirmation email is on its way.', home: 'Back to the home page' },
		fr: { title: 'Merci', text: 'Votre paiement a bien été reçu. Un e-mail de confirmation vous arrive.', home: "Retour à l'accueil" }
	};
	const t = $derived(getLocale() === 'fr' ? copy.fr : copy.en);
</script>

<Seo title={t.title} description={t.text} />

<main class="container merci">
	<h1>{t.title}</h1>
	<p class="lede">{t.text}</p>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a class="button" href={localizeHref('/')}>{t.home}</a>
</main>
