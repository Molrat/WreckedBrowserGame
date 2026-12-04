# Session

The session layer (`src/session/`) is everything around a game that is the same for every game: the lobby, players joining and leaving, spectating, pausing, lost controllers, and the clock that steps the simulation. A game only describes its rules and looks, through one `GameDefinition`. **A local game is a session whose host and only client are in the same page**; online play puts them on different machines without changing the games (see [../networking/](../networking/README.md)).

| Doc | What it covers |
|-----|----------------|
| [game-contract.md](game-contract.md) | What a game implements: `GameDefinition` and `GameInstance` |
| [seats-and-flow.md](seats-and-flow.md) | Seats and their states, the lobby, joining a running match, pause, lost controllers |
| [runtime.md](runtime.md) | How one frame runs: host, client, commands, input routing, screens |

## Where things live

```
src/session/
├─ contract/   # what games implement: GameDefinition, GameInstance, JoinPolicy, settings, SeatInfo …
├─ state/      # plain-data session state: SessionState, Seat, ClientState, DeviceBinding …
├─ commands/   # SessionCommand and applySessionCommand: the only way a client changes session state
├─ host/       # SessionHost (the authority) and its pure helpers: countdown, admitting, expiring seats
├─ client/     # LocalClient and its controllers: turn button presses into commands
├─ input/      # LocalDevices (the page's controllers) and SessionSeatRouter (devices → seat input)
├─ ui/         # the session's canvas screens: lobby, banners, pause menu, scoreboard; session sounds
└─ runtime/    # SessionLoop, its frame clocks (clock/), GameStepper, startLocalSession
```

## Rules

- **Games never import from `src/session` except `contract/`.** Only the shell (`src/app`) calls `startLocalSession`.
- **Session state is plain data**, like ECS state. Classes hold behaviour, never state that other parts read.
- **Clients change session state only by sending a `SessionCommand`.** Only `applySessionCommand` and `SessionHost` change it. Locally `send` applies the command at once; online it becomes a message to the host.
- **Session menus are drawn by the session**, so they look the same in every game. A game's own screens (between rounds, results) stay in the game.
