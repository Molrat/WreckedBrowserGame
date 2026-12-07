# The game contract

A game exports one `GameDefinition` ([GameDefinition.ts](../../../src/session/contract/GameDefinition.ts)). Void Racer's is [voidRacerDefinition.ts](../../../src/games/void-racer/voidRacerDefinition.ts).

| Field | Meaning |
|-------|---------|
| `id`, `title` | Shown in the lobby; the shell's registry repeats them for the home page |
| `minPlayers`, `maxPlayers` | The lobby starts a match only with at least `minPlayers` seats, all ready; it never has more than `maxPlayers` |
| `joinPolicy` | When someone who joins a running match plays: `'immediate'`, `'nextRound'` or `'nextMatch'`. Until then they spectate |
| `settings` | Game settings the lobby shows. Each has a `key`, a `label` and a list of `options`; values reach `createState` by key |
| `seatColors` | One colour per seat, at least `maxPlayers`. Seat `colorIndex` indexes this list |
| `otherSeatPrediction` | Optional. How an online client's prediction drives other players between snapshots: `'repeatInput'` (default: keep the input the host last used, for games where players hold controls) or `'neutralInput'` (let go of every control, for games where players mostly tap). See [prediction.md](../networking/prediction.md) |
| `create(context)` | Builds the `GameInstance` once per page, with the render APIs in `context` |

## GameInstance

`create` returns a `GameInstance` ([GameInstance.ts](../../../src/session/contract/GameInstance.ts)). It lives as long as the page; each match gets a fresh state.

| Member | The session calls it … |
|--------|------------------------|
| `simulation`, `presentation` | … every step / every frame (see [runtime.md](runtime.md)) |
| `createState(settings)` | … when the lobby opens and when a match starts. A new match without players. It is also presented behind the lobby, so it decides the lobby music |
| `addSeat(state, seat)` | … when a seat starts playing: at match start, and for late joiners when the join policy allows |
| `removeSeat(state, seatId)` | … when a playing seat leaves or its lost controller isn't back in time |
| `startMatch(state)` | … once, after the match's first seats are added |
| `getPhase(state)` | … every frame: `'playing'`, `'betweenRounds'` (late joiners may enter), `'gameOver'`, or `'finished'` (back to the lobby) |
| `getScores(state)` | … for the scoreboard overlay |
| `drawControls(draw, x, y)` | … in the lobby and in the pause menu |

`addSeat`, `removeSeat` and `startMatch` run inside `withSimulationContext`, so they may call `nextId()` and `random()`.

## What the game decides, and what it doesn't

- The game decides **when** late joiners may enter (`joinPolicy` plus `getPhase`) and **what** joining and leaving mean for its world (`addSeat`, `removeSeat`). Void Racer destroys a leaving car mid-round, so placements still work, and doesn't revive it.
- The session decides everything players see about it: the lobby, "P3 is watching · joins the next round", the pause menu, "controller lost". A game never draws these.
- A game ends a match by reporting `'finished'` from `getPhase`; the session then takes everyone back to the lobby.
