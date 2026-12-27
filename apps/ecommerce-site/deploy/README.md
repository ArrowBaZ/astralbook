# Deploying the storefront on the OVHcloud VPS

Decision AB-010: OVHcloud VPS in France, `adapter-node`, Node 22 LTS, Nginx in front, Let's Encrypt for TLS.
Placeholders: `example.com` (domain), `astralbook` (system user). Replace them before use.

## One-time setup (root on the VPS)

1. Create the user and folders:
   ```sh
   useradd --system --home /srv/astralbook --shell /usr/sbin/nologin astralbook
   mkdir -p /srv/astralbook/app /etc/astralbook
   ```
2. Install Node 22 LTS and Nginx; get a certificate with `certbot --nginx -d example.com -d www.example.com`.
3. Copy `deploy/astralbook.env.example` to `/etc/astralbook/astralbook.env`, set the real domain, then
   `chown root:astralbook /etc/astralbook/astralbook.env && chmod 0640 /etc/astralbook/astralbook.env`.
4. Install the unit and the Nginx site from this folder, then:
   ```sh
   systemctl daemon-reload && systemctl enable --now astralbook
   ln -s /etc/nginx/sites-available/astralbook /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx
   ```

## Each release (from the laptop)

```sh
cd apps/ecommerce-site && npm ci && npm test && npm run check && npm run build
rsync -az --delete build package.json package-lock.json deploy/ user@VPS:/srv/astralbook/app/   # adjust the paths
ssh user@VPS 'cd /srv/astralbook/app && npm ci --omit=dev && sudo systemctl restart astralbook'
```

Then run the smoke test against the live site and the browser pass from AB-1411:

```sh
npm run smoke -- https://example.com
```

## Checks after a deploy

- `systemctl status astralbook` is active; `journalctl -u astralbook -n 50` has no errors.
- `curl -sI https://example.com/` shows the security headers and the CSP.
- `https://example.com/sitemap.xml` and `/robots.txt` answer with the real domain.

## Known limits

- The app reads `PUBLIC_SITE_URL` and `ORIGIN` only from the process environment. `node build` does not read `.env`.
- Static files under `/_app/` are served by Node (through Nginx). The security headers come from the app, so they are missing on anything Nginx serves itself.
- Single VPS, no failover. Backups of `/etc/astralbook` and the Nginx site are manual.
