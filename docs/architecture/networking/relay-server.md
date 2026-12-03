# Relay server

`server/src/` is a small Node program: an HTTP server with one WebSocket endpoint at `/ws` (`ws` package, per-message deflate, 1 MB message limit). It imports only `src/protocol/` and itself.

| File | Does |
|------|------|
| `main.ts` | Starts the server on `PORT` (default 8787) |
| `RelayServer.ts` | Accepts connections, parses messages, pings every 15 s and drops connections that don't answer |
| `handleClientMessage.ts` | Carries out one message: hello, watch, create, update, join, pass along |
| `leaveRoom.ts` | A client leaving tells the host; a host leaving closes the room for everyone |
| `RoomRegistry.ts`, `createRoomCode.ts` | Open rooms by 4-letter code (no I or O) |
| `sanitizeAnnouncement.ts` | Trims a host's room description to known fields and sizes |

## Running it

- **Development:** `npm run relay` (builds `server/dist/relay.mjs` with Vite, then runs it). `npm run dev` and `npm run preview` forward `/ws` to `localhost:8787`.
- **Tests:** `tests/net/online.test.ts` starts a relay in-process on a free port and plays host and client against it.
- **Production:** `server/Dockerfile`, the `relay` service in `deploy/server/compose.yml` and the `/ws` route in its Caddyfile. Setting it up is a manual step; see [deploy/README.md](../../../deploy/README.md).
