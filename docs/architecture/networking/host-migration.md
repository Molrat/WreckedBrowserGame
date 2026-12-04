# Host migration

When an online host leaves (closes the tab, loses its connection, or misses two heartbeats), the game doesn't end. One of the other players' pages becomes the host and the match carries on.

## What happens

1. **Relay** (`server/src/leaveRoom.ts`, `promoteNewHost.ts`): the room's longest-connected client becomes its host. The relay keeps the room code, lists it under the new host's name, and sends everyone in the room `hostChanged { hostClientId, previousHostClientId }`. A host alone in its room just closes it.
2. **The chosen client** (`startOnlineClient` → `promoteToHost`):
   - `RemoteClientLoop.handOver()` applies what the old host still sent and stops showing, keeping the connection and the game's presentation.
   - Its copies of the session and the game become the authority: `new SessionHost(definition, game, ONLINE_HOST_OPTIONS, { session, state })`. Adopting a running match marks its playing seats as already in the game (`GameSeatSync.adopt`), so no player is added twice.
   - `restoreUnsyncedFields` gives controlled entities back the input fields that snapshots leave out.
   - The previous host's seats become `disconnected`: held 60 s like any lost seat, then removed.
   - The page starts an online host loop (`createHostLoop`, the same one `startOnlineHost` uses). Its first snapshot is a keyframe for everyone.
3. **The other clients** keep their loop. Their `toHost` messages now reach the new host, and its keyframe replaces their state.

## Why this works without extra protocol

- **Every client already holds the whole game.** Snapshots carry every simulation field, the RNG seed and the id counter included (see the ECS rules). Only the entities' copied input is left out, and the next step's seat input replaces it anyway.
- **The relay never sees game state.** It only re-points the room.

## Limits

- The new host carries on from the last snapshot it received, so up to about 50 ms of the old host's game is lost. Players may see things jump by that much.
- A dropped player doesn't hold up "everyone ready" checks: games use `allConnected` (`src/engine/utils/`) for those.
