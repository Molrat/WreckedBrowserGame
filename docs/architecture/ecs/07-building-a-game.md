# 7. Building a new game

The worked example is Void Racer (`src/games/void-racer`). Copy its structure, not its content. Hex Guard (`src/games/hex-guard`) is a smaller second example: co-op, waves instead of rounds, `'immediate'` joining, a fixed camera and no sound.

## 1. Folders

```
src/games/<game>/
├─ <game>Definition.ts      # the GameDefinition the session uses (see ../session/game-contract.md)
├─ game/                    # the GameInstance: createSystems.ts, createPresentationParts.ts, seat hooks
├─ config/                  # tuning constants (plain values / typed objects)
├─ state/
│  ├─ GameState.ts          # EngineState & { your fields }
│  ├─ StateInitializer.ts   # createInitialGameState()
│  ├─ components/           # game-only components (types)
│  ├─ entities/             # entity types (intersections) + Factories/
│  └─ ui/                   # menu / HUD state slices (types)
├─ queries/<X>/             # isX.ts + IX.ts
├─ systems/                 # ISystem.ts alias + one folder per area (menuSystems/, roundSystems/, ...)
├─ events/
│  ├─ EventBus.ts           # alias: EngineEventBus<GameEvent>
│  └─ eventTypes/GameEvent.ts
├─ deviceOutput/
│  ├─ graphics/
│  │  ├─ common/            # game-specific drawers built on the render APIs
│  │  ├─ effects/           # IEffectRenderer implementations
│  │  └─ gameState/
│  │     ├─ world/          # IRenderer implementations (meters)
│  │     └─ ui/             # IScreenRenderer implementations (pixels)
│  └─ audio/
│     ├─ eventBasedSounds/  # ISoundPlayer implementations
│     └─ continuousSounds/  # IContinuousSoundPlayer implementations
└─ assets/                  # sounds, music, images
```

Plus one entry in [src/app/games/gameRegistry.ts](../../../src/app/games/gameRegistry.ts): id, title, description, colour and a `start` that imports the definition and calls `startLocalSession`. That puts the game on the home page's Local list and at `/#/play/<id>`; the dynamic `import()` keeps its code out of the page until someone plays it.

## 2. State

```ts
// state/GameState.ts
export type GameState = EngineState & {
  ui: UIState;
  // round, score, settings, level progress...
};
```

`StateInitializer.createInitialGameState()` returns every field of `EngineState` (`entities: []`, `deadEntities: []`, `time: { total: 0 }`, `seatInputs: []`, `rngState: <seed>`, `nextEntityId: 0`, `input: { gamePads: [], keyPressed: false }`, `camera: {...}`, `aspectRatio: 1`) plus your own.

The session calls `createState` **outside** `withSimulationContext` (only `addSeat`, `removeSeat` and `startMatch` run inside it). If your initial state already holds entities (Hex Guard's core), build them inside `withSimulationContext(state, () => …)` so `nextId()` and `random()` use the new state's counter and seed.

## 3. Menus, levels and rounds

**The session owns every menu that is the same in all games**: the lobby (joining, ready, game settings), the pause menu, the "watching, joins next round" banner, the lost-controller notice and the scoreboard. A game never draws or handles these; see [../session/](../session/README.md).

A game's **own** screens (between rounds, results, a level intro) are ordinary game state plus a system plus a screen renderer, exactly like a level:

```ts
// state/ui/UIState.ts
export type MenuType = 'lobby' | 'roundResults' | 'gameOver' | null;   // null = playing
```

```ts
// systems/menuSystems/RoundResultsSystem.ts
export class RoundResultsSystem implements ISystem {
  update(state: GameState, eventBus: EventBus, dt: number): void {
    if (state.ui.openMenu !== 'roundResults') return;
    for (const player of state.entities.filter(isPlayer)) {
      if (justPressed(player.currentGamepad, player.previousGamepad, 'triangle')) player.ready = true;
    }
    const players = state.entities.filter(isPlayer);
    if (allConnected(state, players, p => p.ready)) state.ui.openMenu = null;   // next round
  }
}
```

- Switching screens = setting `state.ui.openMenu` (or your own phase field). Report it to the session through `getPhase`: `'betweenRounds'` lets waiting players in, `'finished'` ends the match.
- With `joinPolicy: 'immediate'` the session calls `addSeat` in **any** phase, your results screen included. Make sure a ship added there can't block the match from finishing (in Hex Guard the newcomer simply has to press △/Y too).
- Wait for players with `allConnected` (`engine/utils/`), never `players.every(...)`: a player whose controller or connection is gone must not hold up the rest.
- Gameplay systems are paused with `runWhen(isPlaying, ...)`.
- Players read their buttons from their `Controllable` (`currentGamepad` / `previousGamepad`). Before a match there are no players: that's the session's lobby.
- Keep "what happened last step" in state, never in a private field of a system (Void Racer's `MenuTransitionSystem` sets `ui.menuJustClosed`), so a copied state behaves the same.

## 4. Wiring: the definition, the instance and the registry

A game gives the session one `GameDefinition` and builds its parts in a `GameInstance` ([../session/game-contract.md](../session/game-contract.md)). Void Racer:

```ts
// voidRacerDefinition.ts
export const voidRacerDefinition: GameDefinition<GameState, GameEvent> = {
  id: 'void-racer', title: 'Void Racer', minPlayers: 1, maxPlayers: 4,
  joinPolicy: 'nextRound',
  settings: [{ key: 'carouselEnabled', label: 'Carousel platforms', options: [/* Off, On */], defaultIndex: 0 }],
  seatColors: PLAYER_COLOR_PALETTE.map(([color]) => color),
  create: context => new VoidRacerGame(context),
};

// game/VoidRacerGame.ts
export class VoidRacerGame implements GameInstance<GameState, GameEvent> {
  readonly simulation = new Simulation<GameState, GameEvent>(createSystems());
  readonly presentation = new Presentation(createPresentationParts(context));   // in the constructor
  createState(settings) { return StateInitializer.createInitialGameState(settings.carouselEnabled === true); }
  addSeat(state, seat) { state.entities.push(...PlayerFactory.createWithWheels(seat.seatId, seat.colorIndex)); }
  // removeSeat, startMatch, getPhase, getScores, drawControls
}
```

- `game/createSystems.ts` lists the systems in order; `SetPreviousButtonsSystem` is last.
- `game/createPresentationParts.ts` builds the view systems (camera), renderers, effects, sounds and music.
- A game imports only `src/engine`, `src/session/contract` and itself ([../layers.md](../layers.md)). The shell (`src/app`) starts it from the registry:

```ts
// src/app/games/gameRegistry.ts
{
  id: 'void-racer', title: 'Void Racer', description: '…', color: '#00ffff',
  start: async options => {
    const { voidRacerDefinition } = await import('@/games/void-racer/voidRacerDefinition');
    return startLocalSession(voidRacerDefinition, options);
  },
},
```

## 5. Engine or game?

Put code in `src/engine` only if **every** game could use it unchanged and it doesn't need to know about any game's state shape, menus or rules. Otherwise it belongs in the game. When in doubt, start in the game and move it later.

When you add to the engine:
- It must import only from `src/engine` (`npm run check:layers`).
- Generic systems take `EngineState` and emit `EngineEvent`. If a game needs to customise behavior, inject an interface (`IProjectileFactory`) or a config, or let the game gate it with `runWhen`.

## 6. Checklist before you're done

- [ ] No `any`. One type/interface/class per file. Files under 100 lines.
- [ ] State is plain data built with `&`; entity types used only in factories / initializer.
- [ ] Every system filters with a query and its helpers take `IX` interfaces.
- [ ] World values are meters, Y up, angles counterclockwise; screen values are pixels, Y down.
- [ ] No renderer touches `ctx`; new primitives went into `common/` helpers + the render API.
- [ ] Sounds and effects are triggered by events; nothing that reads events changes state.
- [ ] `SetPreviousButtonsSystem` is the last system.
- [ ] The game exports a `GameDefinition` and draws no lobby, pause or join screens of its own.
- [ ] Simulation code uses `random()` and `nextId()`, never `Math.random()`.
- [ ] `npm test` and `npm run build` pass (the build runs the layer check and the type check).
- [ ] The game has an entry in `src/app/games/gameRegistry.ts`.
