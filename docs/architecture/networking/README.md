# Networking

Online play reuses the session layer unchanged: **the host's page runs the same `SessionHost` and simulation as a local game**, and a small relay server passes messages between the host and the other players' pages. The relay knows rooms, not games.

```
 client page                          relay (server/)                        host page
 ───────────                          ───────────────                        ─────────
 RemoteClientLoop                      rooms by code                         SessionLoop + SessionHost
   menus → SessionCommand  ──toHost──►  passes payloads  ──fromClient──►   HostNetwork → isCommandAllowed → host.apply
   controllers → input     ──toHost──►                   ──fromClient──►   RemoteInputStore → SessionSeatRouter
   applySnapshot  ◄──fromHost──        ◄──toClients──                       SnapshotEncoder (20 per second)
   session copy   ◄──fromHost──        ◄──toClients──                       session state (when it changes)
```

| Doc | What it covers |
|-----|----------------|
| [protocol.md](protocol.md) | The relay messages and the host/client messages inside them |
| [relay-server.md](relay-server.md) | The Node relay: rooms, heartbeats, limits, building and running it |

## Decisions (v1)

- **The host is a player's browser** and its state is authoritative. Clients never simulate; they show snapshots, moving entities smoothly between them (pose interpolation), and send their controllers' input.
- **WebSockets through the relay** (`/ws` on the site). Delivery is ordered and reliable, so snapshots can be deltas against the previous one; `ws` compresses messages (per-message deflate).
- **No host migration, WebRTC or client-side prediction yet.** If the host leaves, the room closes and everyone goes back to the Online screen with a notice. Your own input therefore reaches the screen after one round trip.
- **Pause is personal online**: the pause menu opens for that player only and their seat gets neutral input; the game keeps running. Only the host can send everyone back to the lobby or change game settings.
- **Known limit:** the host's simulation runs on the page's animation frames, so it stops while the host's tab is hidden. Moving it to a Web Worker is the next step for robustness.

## Where things live

| Folder | What |
|--------|------|
| `src/protocol/relay/` | Relay messages and room info, shared by browser and server. Imports nothing else |
| `src/session/net/` | `RelayConnection`, `HostNetwork`, `InputSender`, snapshots, message checks |
| `src/session/runtime/` | `startOnlineHost`, `startOnlineClient`, `RemoteClientLoop`, `createGameStarter` |
| `src/app/online/`, `src/app/screens/OnlineScreen.ts` | The Online screen: live room list, Host buttons, join by code |
| `server/` | The relay itself (Node + `ws`), bundled into one file by `npm run relay:build` |
