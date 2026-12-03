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

The engine has no menu, level or round system. **A menu is ordinary game state plus a system plus a screen renderer**, exactly like a level:

```ts
// state/ui/UIState.ts
export type MenuType = 'start' | 'settings' | 'gameOver' | null;   // null = playing
export type UIState = { openMenu: MenuType; settingsMenu: SettingsMenuState; /* ... */ };
```

```ts
// systems/menuSystems/SettingsMenuSystem.ts
export class SettingsMenuSystem implements ISystem {
  update(state: GameState, eventBus: EventBus, dt: number): void {
    if (state.ui.openMenu !== 'settings') return;
    for (let i = 0; i < state.input.gamePads.length; i++) {
      const pad = state.input.gamePads[i];
      const prev = state.input.previousGamepads[i];
      if (justPressed(pad, prev, 'dpadDown')) { /* move cursor */ }
      if (justPressed(pad, prev, 'triangle')) state.ui.openMenu = null;  // start playing
    }
  }
}
```

```ts
// deviceOutput/graphics/gameState/ui/SettingsMenuRenderer.ts
export class SettingsMenuRenderer implements IScreenRenderer<GameState> {
  render(state: GameState, draw: IScreenRenderAPI): void {
    if (state.ui.openMenu !== 'settings') return;
    draw.clear();
    draw.fillBackground('#0a0a14');
    // draw items from state.ui.settingsMenu
  }
}
```

- Switching screens = setting `state.ui.openMenu` (or your own phase field).
- Gameplay systems are paused with `runWhen(isPlaying, ...)` in `main.ts`.
- A menu system that opens on the same frame as the button press that opened it should ignore its first frame (keep a private `wasActive` flag), or the same press triggers twice.
- Emit events (`StartMenuPlayerJoined`, ...) for menu sounds and flashes.

## 4. `main.ts`

`main.ts` is the only file that names concrete classes. It wires, in this order:

```ts
const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
const cameraRenderAPI = new CameraRenderAPI(ctx);
const screenRenderAPI = new ScreenRenderAPI(ctx);
// resize canvas to window on load and on 'resize'

const gameState = StateInitializer.createInitialGameState();

const inputInjectors = [
  new ControllersInjector(new CombinedGamepadProvider([new WebHIDGamepadProvider(), new BrowserGamepadProvider()])),
  new AspectRatioInjector(),
];

const isPlaying = (s: GameState) => s.ui.openMenu === null;
const systems: ISystem<GameState, GameEvent>[] = [
  /* menu systems */,
  new AssignButtonsToPlayerSystem(),
  /* intent systems */,
  /* forces */,
  new CollisionSystem(new SimpleCollisionComputer(COLLISION_CONFIG)),
  new MovementSystem(),
  /* gameplay, gated: */ runWhen(isPlaying, new LifeSpanSystem()),
  new SetPreviousButtonsSystem(),           // always last
];

const viewSystems = [new CameraSystem(CAMERA_CONSTANTS)];   // once per frame, local state only
const renderers = [new MyBackgroundRenderer(), renderWhen(isPlaying, new DepthSortedRenderer())];
const screenRenderers = [new StartMenuRenderer(), new HudRenderer()];
const effectRenderers = [new ExplosionEffectRenderer(cameraRenderAPI), new MenuFlashEffect(screenRenderAPI)];
const soundPlayers = [new GameplaySoundPlayer(audioCache)];
const continuousSoundPlayers = [new MusicPlayer()];

const simulation = new Simulation<GameState, GameEvent>(systems);
const presentation = new Presentation<GameState, GameEvent>({
  cameraDraw: cameraRenderAPI, screenDraw: screenRenderAPI, viewSystems,
  renderers, screenRenderers, effectRenderers, soundPlayers, continuousSoundPlayers,
});
new FrameLoop(gameState, inputInjectors, new IdentitySeatRouter(), simulation, presentation).start();
```

`main.ts` is the only file in a game that may import from `src/session` (it is the composition root); see [../layers.md](../layers.md).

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
- [ ] Simulation code uses `random()` and `nextId()`, never `Math.random()`.
- [ ] `npm test` and `npm run build` pass (the build runs the layer check and the type check).
- [ ] The game page, `vite.config.ts` input and home page card are added.
