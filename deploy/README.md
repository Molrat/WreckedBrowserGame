# Hosting: polygoniac.com

The game is static files, served from the owner's shared VPS (`85.215.172.82`). GitHub Pages is no longer used.

```
browser ──https──► edge Caddy (:443, TLS, shared with the other apps on the server)
                     └─► polygoniac-web-1 (caddy:2, 127.0.0.1:8082) ──► /srv/polygoniac/web-root/current
```

**Deploy**: every push to `main` (or *Run workflow*) runs `.github/workflows/deploy.yml`: `npm ci`, `npm run build`, then
`tar` of `dist/` over SSH to the user `polygoniac-deploy`. That user's only key is restricted to one command,
`/srv/polygoniac/deploy.sh` (`restrict,command=` in its `authorized_keys`): it unpacks the release beside the live one,
carries the previous release's own `assets/` over for tabs still open on it, swaps the `current` symlink in one step and
keeps the three newest releases. The key cannot open a shell, use Docker or touch anything outside `web-root/`.

**Secret**: `POLYGONIAC_DEPLOY_KEY` — the private half of that key. To replace it: make a new ed25519 key, put its public half
in `/home/polygoniac-deploy/.ssh/authorized_keys` with the same `restrict,command="/srv/polygoniac/deploy.sh"` prefix, and the
private half in the secret.

**On the server** (copies of these files are in [`server/`](server/), kept in step by hand — the deploy never changes them):

| Path | What |
|---|---|
| `/srv/polygoniac/compose.yml` | The file server container. Started once: `cd /srv/polygoniac && docker compose up -d` |
| `/srv/polygoniac/caddy/Caddyfile` | Hashed `/assets/*` cached a year, the rest `no-cache` |
| `/srv/polygoniac/deploy.sh` | The deploy key's forced command, owned by root |
| `/srv/polygoniac/web-root/` | Releases, owned by `polygoniac-deploy` |
| `/srv/edge/sites/polygoniac.caddy` | The edge's site block: `polygoniac.com` → `127.0.0.1:8082`, `www` redirects to it |

**DNS** (at Strato, which also holds the mail): `A` of `polygoniac.com` and `www` → `85.215.172.82`. MX stays on Strato.
