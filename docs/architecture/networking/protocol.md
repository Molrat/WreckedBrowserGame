# Protocol

All messages are JSON over one WebSocket per page. Types: [src/protocol/relay/](../../../src/protocol/relay/) and [src/session/net/](../../../src/session/net/).

## Relay messages

| Browser → relay | Meaning |
|-----------------|---------|
| `hello { clientId, name }` | Who this page is. `clientId` lives in `sessionStorage`, so a reload in the same tab is the same player |
| `watchRooms` | Send me the room list now and whenever it changes |
| `createRoom { room }` / `updateRoom { room }` | Host: open a room / update its public description (`RoomAnnouncement`) |
| `joinRoom { code }` | Client: join the room with this 4-letter code |
| `toHost { payload }` | Client → its host |
| `toClients { payload, clientId? }` | Host → one client, or all of them |

| Relay → browser | Meaning |
|-----------------|---------|
| `rooms { rooms }` | The open rooms (`RoomInfo`: code, game, host name, players, lobby or playing) |
| `roomCreated { code }` / `roomJoined { code, hostClientId }` / `roomError { reason }` | Answers to create and join |
| `peerJoined { clientId, name }` / `peerLeft { clientId }` | Host: a client came or went |
| `fromClient { clientId, payload }` / `fromHost { payload }` | A payload passed along. The relay sets `clientId`, so a client can't pretend to be another |
| `hostChanged { hostClientId, previousHostClientId }` | Clients: the host left and `hostClientId` took over (see [host-migration.md](host-migration.md)). A host alone in its room just closes it |

## Payloads

| Client → host (`ClientToHost`) | Host does |
|--------------------------------|-----------|
| `command { command }` | Applies the `SessionCommand` if `isCommandAllowed`: a client may join as itself and ready, leave, disconnect or reconnect **its own** seats; nothing else |
| `input { seq, inputs: SeatPad[] }` | Stores each pad for that client's own seats; `SessionSeatRouter` feeds them to the game, and remembers `seq` as that client's input ack. During a match sent every simulation step (60 per second at most); otherwise when it changes and at least every 0.25 s |

| Host → client (`HostToClient`) | Client does |
|--------------------------------|-------------|
| `session { session }` | Replaces its copy of the session state (seats, phase, settings). Sent with a snapshot when it changed since the last one |
| `snapshot { snapshot, inputAcks }` | `applySnapshot` into its copy of the game state, then hands `events` to the game's sounds and effects. `inputAcks`: per client, the last input `seq` the host had when it took the snapshot (for prediction). 20 per second |

A `StateSnapshot` holds every non-entity field of the simulation state, the entities that changed since the previous snapshot, the ids of removed entities, and the game's events since then. A joining client gets a keyframe (all entities) first. Never sent: the local fields (`input`, `camera`, `aspectRatio`), `seatInputs`, and the entity fields `currentGamepad` and `previousGamepad` (`restoreUnsyncedFields` puts neutral ones back when a client's copy must be stepped).

## Reconnecting

When a client's connection drops, the host marks its seats `disconnected` (held 60 s; online the game doesn't pause). The same tab rejoining the room with the same `clientId` gets the session and a keyframe, and ✕/A on a controller takes its seat back.
