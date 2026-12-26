# 0006. Static site on OVHcloud shared hosting

- **Status:** Accepted (supersedes the VPS decision in AB-010)
- **Date:** 2026-12-26

## Context
The storefront was built for a Node server on an OVHcloud VPS (AB-010, 2026-12-22). The OVH plan actually bought is shared hosting ("Hosting Startup"), which serves static files only. Checkout, orders and print jobs already run on Supabase and Edge Functions, so the storefront needs no server of its own.

## Decision
Build the storefront with @sveltejs/adapter-static and upload build/ to the shared hosting. @sveltejs/adapter-node is removed.
- Every route is prerendered (root layout sets prerender = true).
- robots.txt, sitemap.xml, llms.txt, manifest.webmanifest and favicon.ico are prerendered files.
- The /product to /natal-chart-book-gift 301 and the frame-ancestors header live in static/.htaccess (Apache).
- PUBLIC_SITE_URL must be set when building, because sitemap and canonical URLs use it.

## Consequences
- The server-side language redirect is gone. Visitors choose a language from the links.
- Host-level headers (HSTS, the rest of the security headers) depend on what OVH allows in .htaccess. Verify after upload.
- The VPS, nginx and systemd files in apps/ecommerce-site/deploy/ are unused until a VPS is chosen.
- Related tasks: AB-1413, AB-115, AB-1412.
