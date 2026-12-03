# Seats and the session flow

A **seat** is one player on one device on one client ([Seat.ts](../../../src/session/state/Seat.ts)). One device feeds one seat; one client can hold several seats (couch play). The game sees a seat as a `seatId`: `SeatInput` in `state.seatInputs` and `Controllable.seatId` on its entity.

## Seat states

```
              ✕/A in lobby                △/Y                  match starts
  (no seat) ─────────────────► lobby ◄──────────► ready ────────────────────► active
      │                                                                      ▲    │
      │ ✕/A during a match                                                   │    │ controller lost
      ├──────────────────────────── 'immediate' ─────────────────────────────┘    ▼
      │                                                                      disconnected
      └──► waiting (spectating) ── next round / next match, by join policy ──► active
                                                                    back in time ▲ │ 60 s pass
                                                                                 └─┤
                                                         leave (○/B in lobby, pause menu) → seat removed
```

- `lobby` → `ready` → `active`: the lobby. The match starts after a 3 s countdown once there are at least `minPlayers` seats and all are ready. Anyone joining or un-readying cancels the countdown.
- `waiting`: joined a running match; spectates until the join policy lets them in.
- `disconnected`: the seat's controller (later: connection) is gone. Locally the match pauses. The seat is held for 60 s; ✕/A on another free controller takes it over. Then it is removed.
- When a match ends every seat returns to `lobby`, not ready.

## Buttons

| Where | Button | Does |
|-------|--------|------|
| Lobby | ✕ / A on a free controller | Join |
| Lobby | △ / Y | Ready / not ready |
| Lobby | ○ / B | Leave |
| Lobby | ○ / B on a controller without a seat | Back to the menu |
| Lobby | D-pad ▲▼ ◀▶ | Choose and change a game setting |
| Match | ✕ / A on a free controller | Take over a lost seat, or join |
| Match | Start (Options / Menu) | Pause; that player drives the pause menu |
| Match | Hold Select (Share / View) | Scoreboard |
| Pause | ▲▼, ✕ / A, ○ / B | Choose, confirm, resume |

The pause menu offers **Resume, Controls, Leave game, Back to lobby, Exit to home**. Game input pauses while a menu is open, and buttons still held when it closes don't count as presses in the game.
