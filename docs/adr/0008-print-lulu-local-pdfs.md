# 0008. Lulu for printing; PDFs generated locally and stored in Supabase Storage

- **Status:** Accepted
- **Date:** 2026-12-26

## Context
Lulu's Print API creates print jobs from PDF files it fetches from public URLs (source_url). The owner prefers generating the book PDFs on his own computer rather than on a server.

## Decision
- Use the Lulu Print API. Sandbox first (separate account at developers.sandbox.lulu.com), production later.
- Use the dotted pod_package_id format only (the legacy format ends on 1 February 2027).
- PDFs are generated on the owner's computer for each paid order and uploaded to a private Supabase Storage bucket. The print job is created with signed URLs to those files.
- Cost is checked with the print-job cost calculation endpoint before the price is set.

## Consequences
- Fulfilment has a manual step until the upload is automated. The order must be in paid state before the PDFs are produced.
- Lulu charges the account per book and per shipment: the price must cover print, shipping, Mollie fees and VAT.
- Related tasks: AB-404, AB-903, AB-904, AB-804, AB-1003 (probe still needs the hardcover pod id).
