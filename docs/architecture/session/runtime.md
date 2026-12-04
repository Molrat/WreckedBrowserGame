# Runtime

`startLocalSession(definition, options)` ([startLocalSession.ts](../../../src/session/runtime/startLocalSession.ts)) builds the parts below and starts the `SessionLoop`, which owns the clock.

## The clock

`SessionLoop` asks an `IFrameClock` (`runtime/clock/`) for each frame:

- **`AnimationFrameClock`** (the default, local play): `requestAnimationFrame`. A hidden tab gets no frames, which pauses the game, as players expect.
- **`BackgroundSafeClock`** (online host): animation frames, plus a dedicated worker (`frameTicker.worker.ts`) ticking 60 times a second. When animation frames stall for 50 ms, the ticks run the frame instead, so the host keeps simulating and sending snapshots when its tab is hidden. Browsers barely throttle a worker's timers, and its messages still reach a hidden page.

## One display frame

```
1. devices.poll()                    read this page's controllers (LocalDevices)
2. client.update(context)            controllers turn presses into SessionCommands → host.apply(command)
3. host.update(dt)                   lobby countdown, admit waiting seats, expire lost seats, end match
4. view injectors                    aspect ratio into the game state (local)
5. if a match runs and isn't paused:
     for each fixed step:            GameStepper
       router.route(state)           SessionSeatRouter: bound device → state.seatInputs (neutral if none)
       simulation.step(state, 1/60)
6. game.presentation.present(…)      the game draws and plays (also behind the lobby)
7. session screens                   lobby, watching banner, lost-controller notice, scoreboard, pause menu
```

## Host and client

- **`SessionHost`** ([SessionHost.ts](../../../src/session/host/SessionHost.ts)) is the authority. It owns `SessionState` and the game state, applies commands with `applySessionCommand`, and keeps the game's players in step with the seats (`GameSeatSync`: `addSeat` for every playing seat, `removeSeat` for every seat that is gone).
- **`LocalClient`** ([LocalClient.ts](../../../src/session/client/LocalClient.ts)) runs the controllers of one client in a fixed order: `BindingKeeper`, `DeviceWatcher`, `LobbyController`, `LobbySettingsController`, `InGameJoinController`, `PauseController`, `ScoreboardController`. They read `ClientContext` and change things only through `send` (and their own `ClientState`: bindings, menu cursors).
- A client chooses a new seat's id (`<clientId>-<n>`) and binds its device right away. The binding is confirmed when the seat exists, and dropped if the host never creates it.

## Adding a session feature

- New thing a player can ask for → a new `SessionCommand` member, a small function in `commands/`, a case in `applySessionCommand`, a test.
- New menu behaviour → a new `IClientController`, added to `LocalClient`.
- New screen → a new `ISessionScreen`, added to `sessionScreens()`. Use `SESSION_STYLE`, `drawPanel` and `neonText` so it matches the rest.
