# Relay server

`server/src/` is a small Node program: an HTTP server with one WebSocket endpoint at `/ws` (`ws` package, per-message deflate, 1 MB message limit). It imports only `src/protocol/` and itself.

| File | Does |
|------|------|
| `main.ts` | Starts the server on `PORT` (default 8787) |
| `RelayServer.ts` | Accepts connections, parses messages, pings every 15 s and drops connections that don't answer |
| `handleClientMessage.ts` | Carries out one message: hello, watch, create, update, join, pass along |
| `leaveRoom.ts` | A client leaving tells the host; a host leaving hands the room on, or closes it if nobody else is in it |
| `promoteNewHost.ts` | Makes the longest-connected client the host and tells everyone in the room (`hostChanged`) |
| `RoomRegistry.ts`, `createRoomCode.ts` | Open rooms by 4-letter code (no I or O) |
| `sanitizeAnnouncement.ts` | Trims a host's room description to known fields and sizes |
| `watchForNewRelease.ts` | In production, restarts the relay when a deploy brings a changed `relay.mjs` |

## Running it

- **Development:** `npm run relay` (builds `server/dist/relay.mjs` with Vite, then runs it). `npm run dev` and `npm run preview` forward `/ws` to `localhost:8787`.
- **Tests:** `tests/net/online.test.ts` starts a relay in-process on a free port and plays host and client against it.
- **Bundle check:** `npm run relay:build` ends with `scripts/check-relay-bundle.mjs`, which starts the built file and sends it real messages. Bundling can break what the source tests can't see: `ws`'s optional native add-ons once became empty modules and crashed the relay on its first message over 32 bytes (`server/vite.config.ts` now switches them off).
- **Production:** deployed with the site on every push to `main`: the workflow ships the bundled `relay.mjs`, `deploy.sh` installs it when it changed, and the relay restarts itself on the new file. See [deploy/README.md](../../../deploy/README.md) → "Relay".
