# 7. Building a new game

The worked example is Void Racer (`src/games/void-racer`). Copy its structure, not its content.

## 1. Folders

```
src/games/<game>/
├─ main.ts                  # composition root: builds everything and starts the loop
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

Plus, at the repo root:
- `<game>/index.html`: a full-window `<canvas id="game">` and `<script type="module" src="/src/games/<game>/main.ts">`. Copy `void-racer/index.html`.
- An entry for it in `build.rollupOptions.input` in `vite.config.ts`.
- A card linking to `/<game>/` on the home page (`index.html`).

## 2. State

```ts
// state/GameState.ts
export type GameState = EngineState & {
  ui: UIState;
  // round, score, settings, level progress...
};
```

`StateInitializer.createInitialGameState()` returns every field of `EngineState` (`entities: []`, `deadEntities: []`, `time: { total: 0 }`, `input: { gamePads: [], previousGamepads: [] }`, `camera: {...}`, `aspectRatio: 1`) plus your own.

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
    if (everyoneReady(state)) state.ui.openMenu = null;   // next round
  }
}
```

- Switching screens = setting `state.ui.openMenu` (or your own phase field). Report it to the session through `getPhase`: `'betweenRounds'` lets waiting players in, `'finished'` ends the match.
- Gameplay systems are paused with `runWhen(isPlaying, ...)`.
- Players read their buttons from their `Controllable` (`currentGamepad` / `previousGamepad`). Before a match there are no players: that's the session's lobby.
- Keep "what happened last step" in state, never in a private field of a system (Void Racer's `MenuTransitionSystem` sets `ui.menuJustClosed`), so a copied state behaves the same.

## 4. Wiring: the definition, the instance and `main.ts`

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
- `main.ts` is the page's composition root and the only file in a game that may import from `src/session` beyond `contract/` ([../layers.md](../layers.md)):

```ts
startLocalSession(voidRacerDefinition, {
  cameraDraw: new CameraRenderAPI(ctx),
  screenDraw: new ScreenRenderAPI(ctx),
  gamepads: new CombinedGamepadProvider([new WebHIDGamepadProvider(), new BrowserGamepadProvider()]),
  exitToHome: () => { window.location.href = '/'; },
});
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
- [ ] The game page, `vite.config.ts` input and home page card are added.
