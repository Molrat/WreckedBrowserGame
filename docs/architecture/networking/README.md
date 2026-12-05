# Networking

Online play reuses the session layer unchanged: **the host's page runs the same `SessionHost` and simulation as a local game**, and a small relay server passes messages between the host and the other players' pages. The relay knows rooms, not games.

```
 client page                          relay (server/)                        host page
 ───────────                          ───────────────                        ─────────
 RemoteClientLoop                      rooms by code                         SessionLoop + SessionHost
   menus → SessionCommand  ──toHost──►  passes payloads  ──fromClient──►   HostNetwork → isCommandAllowed → host.apply
   controllers → input     ──toHost──►                   ──fromClient──►   RemoteInputStore → SessionSeatRouter
   applySnapshot  ◄──fromHost──        ◄──toClients──                       SnapshotEncoder (20 per second)
   session copy   ◄──fromHost──        ◄──toClients──                       session state (when it changes, at most 20 per second)
```

| Doc | What it covers |
|-----|----------------|
| [protocol.md](protocol.md) | The relay messages and the host/client messages inside them |
| [relay-server.md](relay-server.md) | The Node relay: rooms, heartbeats, limits, building and running it |
| [host-migration.md](host-migration.md) | What happens when the host leaves: a client takes over the room |
| [prediction.md](prediction.md) | How a client shows the game as it is now, without waiting for the host |

## Decisions

- **The host is a player's browser** and its state is authoritative. Clients never simulate; they show snapshots, moving entities smoothly between them (pose interpolation), and send their controllers' input.
- **WebSockets through the relay** (`/ws` on the site). Delivery is ordered and reliable, so snapshots can be deltas against the previous one; `ws` compresses messages (per-message deflate).
- **Host migration:** when the host leaves, the longest-connected client takes over the room from its own copy of the game, and everyone else plays on. See [host-migration.md](host-migration.md).
- **Prediction:** a client runs its own copy of the whole game ahead of the snapshots and draws that: its own seats on its own input, other seats by default on the input the host last used for them (a game can choose neutral input instead). Every car is shown where it is now, on one timeline. The host uses each client's inputs one per simulation step, so the client's replay matches. See [prediction.md](prediction.md).
- **No WebRTC yet.**
- **Pause is personal online**: the pause menu opens for that player only and their seat gets neutral input; the game keeps running. Only the host can send everyone back to the lobby or change game settings.
- **The host keeps running in the background.** Its loop uses `BackgroundSafeClock`: animation frames while the page is shown, and a tiny worker's ticks (about 20 frames a second) once animation frames stall for 50 ms, as they do in a hidden tab or a minimized window. The simulation itself stays on the page; only the clock comes from the worker. Moving the whole simulation into a worker would split every game's presentation from its state, for no gain players would notice.

## Where things live

| Folder | What |
|--------|------|
| `src/protocol/relay/` | Relay messages and room info, shared by browser and server. Imports nothing else |
| `src/session/net/` | `RelayConnection`, `HostNetwork`, `InputSender`, snapshots, message checks; `prediction/` |
| `src/session/runtime/` | `startOnlineHost`, `startOnlineClient`, `createHostLoop`, `promoteToHost`, `RemoteClientLoop`, `createGameStarter` |
| `src/app/online/`, `src/app/screens/OnlineScreen.ts` | The Online screen: live room list, Host buttons, join by code |
| `server/` | The relay itself (Node + `ws`), bundled into one file by `npm run relay:build` |
