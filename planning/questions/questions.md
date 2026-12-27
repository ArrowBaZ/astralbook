# Decisions I need from you

Each item has my recommendation. Reply "ok" to take it, or give your own answer. Numbering was consolidated on 2026-12-22 (25 items); the epic files use these numbers.

**Status after your replies (2026-12-22):** every item is answered except where a line says "OPEN". The decision is recorded in the `Decision:` line under each item, and the matching task in `planning/epics/` is updated.

## Launch, hosting and suppliers

1. **Hosting and region (AB-010).** Your reply: OVHcloud VPS (Starter / Value) in France, about 5 to 8 EUR a month, to validate the first 100 orders with everything in France.
   - **Decision:** storefront on an OVHcloud VPS in France, served by `adapter-node` (done in `apps/ecommerce-site/vite.config.ts`). Supabase stays on its EU project in Frankfurt (`eu-central-1`): Supabase has no France region, so the data sits in the EU, not in France.
   - **OPEN (low):** if you want the database in France too, we need another host than Supabase.

2. **Email provider (AB-1102).** Your reply: Brevo, key `EMAIL_PROVIDER_API_KEY` set in `.env`, default Brevo settings for now.
   - **Decision:** Brevo. Sending domain and SPF, DKIM, DMARC records are deferred until you have a domain (see item 18).

3. **Print provider (AB-002).** Your reply: keep Lulu, Lulu keys set in `.env`.
   - **Decision:** Lulu is the default. Final choice after the probe (AB-1003) and one proof order (AB-1401).

4. **Hardcover edition (AB-1003, AB-404).** Your reply: we study Lulu's offer, or I fetch the API.
   - **Decision:** the probe ran on the paperback sample ID (`0600X0900.BW.STD.PB.060UW444.MXX`), which is in the dotted format. The hardcover ID is still needed.
   - **OPEN:** the hardcover `pod_package_id`. I could not find a verified hardcover casewrap ID in Lulu's public docs. The source to use is the Lulu price calculator (developers.lulu.com/price-calculator) or the Lulu product catalogue. Send me the ID and I rerun the probe with `--pod`.

5. **Payment provider (AB-003).** Your reply: Mollie, keys set in `.env`.
   - **Decision:** Mollie. `MOLLIE_API_KEY` replaces the generic payment variables. Mollie sends no webhook signing secret; the webhook receives a payment ID and we fetch the status from Mollie's API. Fees go in the price table (AB-702).

6. **Who collects the shipping address (AB-007).** Your reply: we need the address to place the Lulu order, but we do not need to keep it.
   - **Decision:** our own checkout form collects the shipping address (Mollie does not collect it for us). We send it to Lulu when the print job is created, and delete it after the parcel ships, keeping only the order record without personal fields (decision 2026-12-26: deleted once Lulu confirms the print job; the invoice keeps name and address for 10 years, see item 10).

## Product rules (E00)

7. **Birth time unknown (AB-005).** Your reply: ok.
   - **Decision:** a visible choice on step 1 ("I don't know my birth time") that leads to the Generic edition with an explanation. No silent redirect.

8. **Bundles (AB-006).** Your reply: yes, mixing allowed; 10% for 2 books, 15% for 3.
   - **Decision:** one bundle may mix Generic and Personalised editions. Discount 10% for 2 books, 15% for 3.

9. **Premium extras (AB-008).** Your reply: the free PDF is delivered on a download page.
   - **Decision:** free PDF on a download page (signed link, 15 minutes, as for the print assets).
- **Changed 2026-12-26:** the PDF is sold as a small-price entry product in the basket. OPEN: the price (owner), whether it is credited against a later book, and the download window.
   - **OPEN:** which of gilding, bookmark and box are physical, and who makes each one. Needed before AB-008 is done.

10. **Birth-data retention (AB-009).** Your reply: ok.
    - **Decision (changed 2026-12-26):** delete birth date, time and place once Lulu confirms the print job (SENT_TO_PRINT). No retention window after that. Keep the invoice record: buyer name and address, for 10 years as a legal obligation. To be checked by the lawyer (AB-1201).

## VAT and legal

11. **VAT model (AB-004).** Your answers:
    - Register for EU VAT OSS: **yes**.
    - Prices shown VAT-inclusive to EU buyers: **yes** (the company sells to non-business buyers).
    - Lulu collects VAT on EU shipments: **don't know**. To check on a real order (AB-1007) and with the accountant.
    - Duties for non-EU buyers if we sell worldwide later: **don't know**. Later (AB-1008, P2).
    - Company form and VAT number on invoices: see item 12.
    - **OPEN:** the accountant's written answer for the two "don't know" points.

12. **Company details (AB-1209).** Your reply: the company data, from the INSEE record updated 20/12/2026.
    - **Decision:** SAS, SIREN 952 850 980, SIRET of the head office 952 850 980 00014, VAT number FR06952850980, created 25 May 2023, NAF 6201Z (computer programming), head office 4 Chemin des Châtaigniers, 38560 Champ-sur-Drac.
    - **OPEN:** the exact legal name as written on the Kbis, and the contact email for the legal mentions. The INSEE record does not give the trade name.

13. **Lawyer (AB-1201, AB-1202).** Your reply: no lawyer yet.
    - **Decision:** I write a checklist for the lawyer when we reach AB-1201. No review is assumed in the meantime; launch waits for it.

## Chart service

14. **Swiss Ephemeris licence (AB-301).** Your reply: free ephemeris with lower precision. No rewrite in Rust.
    - **Decision:** a free, permissively licensed ephemeris. Swiss Ephemeris (AGPL) is not used, so no commercial licence is bought.

15. **Ephemeris source (AB-301).** Your reply: the free one.
    - **Decision:** the same as item 14. Library choice and precision check are in AB-301.

16. **Geocoding for birth places (AB-302).** Your reply: yes, free, for the soft launch.
    - **Decision:** Nominatim (OpenStreetMap). Usage policy respected: identifying User-Agent, one request per second, results cached.

17. **House system (AB-303).** Your reply: follow the recommendation.
    - **Decision:** Placidus.

## Email, analytics, monitoring

18. **Email sending domain (AB-1102).** Your reply: start with Brevo defaults.
    - **OPEN:** the domain you will send from, and DNS access to add SPF, DKIM and DMARC. Brevo's default sender works for tests, not for production.

19. **Analytics (AB-1305).** Your reply: Plausible, ok.
    - **Decision:** Plausible.

20. **Error monitoring (AB-1206).** Your reply: Sentry, EU region, ok.
    - **Decision:** Sentry, EU region.

## Repository

21. **Git remote and first commit (AB-102, AB-106).** Your reply: create a public GitHub repo named `astralbook` under your account.
    - **Decision:** public repo created: https://github.com/ArrowBaZ/astralbook (origin set, nothing pushed). Pushing from this session is blocked by auto mode, so you run `! git push -u origin main` yourself.
    - **Heads-up:** the repo is public, so the `planning/` folder (company data from the INSEE record, decisions) becomes public with it. Tell me if you want `planning/` kept out of the repo before the push.
    - **OPEN:** the first push and the first CI run (AB-106) wait for that confirmation.

22. **Commit author (AB-102).** Your reply: no preference.
    - **Decision:** your git identity, with the Claude co-author line.

## Languages

23. **UI translations (AB-111).** Your reply: you trust the drafts, no native review.
    - **Decision:** launch with the machine-written drafts for all 24 languages. The risk is recorded in AB-111. Review the most visited languages once there is traffic.

24. **Book languages on sale at launch (AB-114).** Your reply: a short list.
    - **Decision:** EN, FR, DE, ES, IT, NL, the list recommended in the earlier draft. Other languages are added later; the picker shows only the list.
    - **OPEN:** confirm the list, or tell me another.

25. **Fallback language.** Your reply: ok.
    - **Decision:** an unsupported browser language falls back to English, and the book language defaults to English.
