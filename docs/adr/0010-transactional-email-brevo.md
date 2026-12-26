# 0010. Brevo HTTP API for transactional email, sent from Edge Functions

- **Status:** Accepted
- **Date:** 2026-12-26

## Context
Order confirmations must be sent when a payment is confirmed. Edge Functions run on Supabase servers and cannot rely on a fixed outgoing IP address.

## Decision
- Send with the Brevo transactional HTTP API (not SMTP) from mollie-webhook.
- Sender: commandes@editionscelestes.com. Reply-to: contact@editionscelestes.com.
- The domain editionscelestes.com is added to Brevo (done 2026-12-26). DKIM CNAMEs, the brevo-code TXT, an SPF include for Brevo merged into the existing SPF record, and a DMARC record are added in OVH DNS.
- If the Brevo account restricts API access by IP, the key used by the functions must not be restricted, because Supabase egress IPs change.
- A failed email is logged and does not fail the webhook, because the payment is already recorded.

## Consequences
- Until the DNS records are published and Brevo authenticates the domain, sends are rejected.
- Templates are not used yet: the confirmation HTML is in code. Move to Brevo templates if the copy changes often.
- Related tasks: AB-1102 (blocked on DNS), AB-1103.
