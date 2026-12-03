# Hosting: polygoniac.com

The game is static files, served from the owner's shared VPS (`85.215.172.82`). GitHub Pages is no longer used.

```
browser ──https──► edge Caddy (:443, TLS, shared with the other apps on the server)
                     └─► polygoniac-web-1 (caddy:2, 127.0.0.1:8082) ──► /srv/polygoniac/web-root/current
                                                       └─ /ws ──► polygoniac-relay-1 (node:22-alpine) ──► relay-root/current
```

**Deploy**: every push to `main` (or *Run workflow*) runs `.github/workflows/deploy.yml`: `npm ci`, `npm run build`, then
`tar` of `dist/` over SSH to the user `polygoniac-deploy`. That user's only key is restricted to one command,
`/srv/polygoniac/deploy.sh` (`restrict,command=` in its `authorized_keys`): it unpacks the release beside the live one,
carries the previous release's own `assets/` over for tabs still open on it, swaps the `current` symlink in one step and
keeps the three newest releases. The key cannot open a shell, use Docker or touch anything outside `web-root/`.

**Keys** (since 2026-12-03): `authorized_keys` holds two keys with the same restriction: the GitHub Actions key
(`polygoniac-deploy@github-actions`, the one in the secret) and a second one (`polygoniac-deploy`) that replaced it that
day and broke the deploys until the first was added back.

**Secret**: `POLYGONIAC_DEPLOY_KEY` — the private half of that key. To replace it: make a new ed25519 key, put its public half
in `/home/polygoniac-deploy/.ssh/authorized_keys` with the same `restrict,command="/srv/polygoniac/deploy.sh"` prefix, and the
private half in the secret.

**On the server** (copies of these files are in [`server/`](server/), kept in step by hand — the deploy never changes them):

| Path | What |
|---|---|
| `/srv/polygoniac/compose.yml` | The file server and relay containers. Started once: `cd /srv/polygoniac && docker compose up -d` |
| `/srv/polygoniac/caddy/Caddyfile` | Hashed `/assets/*` cached a year, the rest `no-cache` |
| `/srv/polygoniac/deploy.sh` | The deploy key's forced command, owned by root |
| `/srv/polygoniac/web-root/` | Releases, owned by `polygoniac-deploy` |
| `/srv/polygoniac/relay-root/` | Relay releases (`current/relay.mjs`), owned by `polygoniac-deploy` |
| `/srv/edge/sites/polygoniac.caddy` | The edge's site block: `polygoniac.com` → `127.0.0.1:8082`, `www` redirects to it |

**DNS** (at Strato, which also holds the mail): `A` of `polygoniac.com` and `www` → `85.215.172.82`. MX stays on Strato.

## Relay (online play)

The relay (`server/` in the repo) deploys with the site, through the same restricted key:

1. The workflow builds it into one self-contained file (`npm run relay:build`, `ws` bundled in) and puts it in the
   upload as `_relay/relay.mjs`.
2. `deploy.sh` moves it out of the web release into `/srv/polygoniac/relay-root/releases/<sha>/` and swaps
   `relay-root/current`, **only if the file changed**. Site-only deploys leave the relay, and its open rooms, alone.
3. The `relay` container (plain `node:22-alpine`, `relay-root` mounted read-only) runs `current/relay.mjs`. It checks
   that file every 10 s (`RELAY_WATCH`); when a deploy changed it, the relay exits and `restart: unless-stopped`
   starts the new one. Open rooms close at that moment.
4. The file server's Caddy routes `/ws` to `relay:8787`; the edge Caddy passes WebSocket upgrades through unchanged.

So the deploy key still can't run Docker or touch anything outside `web-root/` and `relay-root/`.

Changing `compose.yml`, the Caddyfile or `deploy.sh` itself is still done by hand on the server (copies in
[`server/`](server/)): copy the file to `/srv/polygoniac`, then `docker compose up -d` and, for the Caddyfile,
`docker compose exec web caddy reload --config /etc/caddy/Caddyfile`.

Check it: `curl -s https://polygoniac.com/ws` answers `Polygoniac relay`; `docker compose logs relay` shows restarts.
