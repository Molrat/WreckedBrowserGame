# ECS engine

These docs explain the Polygoniac engine (`src/engine`) and the rules for building a game on it (`src/games/<game>`).
They are written for whoever builds the next game, human or AI. **The rules here are mandatory.** When code in the repo disagrees with these docs, the docs win: don't copy the deviation, and fix it if you touch that code.

These rules add to the project-wide [principles](../principles.md); they don't replace them.

## Read in this order

| # | File | What it covers |
|---|------|----------------|
| 1 | [01-ecs.md](01-ecs.md) | State, components, entities, queries and systems: the ECS model |
| 2 | [02-types-vs-interfaces.md](02-types-vs-interfaces.md) | Exactly when to write `type` and when to write `interface` |
| 3 | [03-game-loop.md](03-game-loop.md) | What happens in one frame, in what order |
| 4 | [04-coordinates-and-rendering.md](04-coordinates-and-rendering.md) | World vs screen coordinates (world Y points **up**), camera, the two render APIs |
| 5 | [05-events-effects-sound.md](05-events-effects-sound.md) | The event bus, visual effects and sound |
| 6 | [06-input.md](06-input.md) | Gamepads, input injectors, previous/current buttons |
| 7 | [07-building-a-game.md](07-building-a-game.md) | Step-by-step: folders, wiring, the registry, menus, checklist |

## The rules in one screen

1. **ECS.** All game data lives in one plain-data state object. Systems hold the logic. Nothing else changes state.
2. **State is `type`, built only by intersection (`&`)** of small component types. No classes in state, no methods in state.
3. **Systems find entities only through queries** (`state.entities.filter(isX)`) and work only on the query's **interface** (`IX`), never on an entity type like `Player`.
4. **One query per folder**: `queries/X/isX.ts` + `queries/X/IX.ts`.
5. **Events are for side effects only** (sound, visual effects). Nothing that reads events may change state.
6. **World coordinates are meters, Y up, angles counterclockwise from +X.** Screen coordinates are pixels, Y down. Never mix them.
7. **Renderers never touch `CanvasRenderingContext2D`.** They call the render API. If a drawing primitive is missing, add a static helper in `deviceOutput/graphics/common/` and expose it on the API.
8. **The engine never imports from a game.** `npm run check:layers` enforces this and the other [layer rules](../layers.md) (it also runs in `npm run build`).
9. **Never use `any`.** One class/type/interface per file. Keep files under 100 lines; split functions and classes early.
10. **Levels, rounds, scores and the game's own screens belong to the game**, not the engine. They are just state plus systems. Lobby, joining, pause and lost-controller screens belong to the [session](../session/README.md).

## Where things live

```
src/
├─ engine/                 # reusable by every game, imports nothing outside src/engine
│  ├─ core/                # Simulation, Presentation, FixedStepAccumulator, EngineState, EventBus, ISystem, runWhen
│  ├─ state/               # components/, entities/, input/ (plain data types)
│  ├─ queries/             # one folder per query: isX.ts + IX.ts
│  ├─ systems/             # generic systems (physics, camera, weapons, lifespan, gamepads)
│  ├─ deviceInput/         # input injectors (gamepads, window aspect ratio)
│  ├─ deviceOutput/
│  │  ├─ graphics/         # IRenderer, IScreenRenderer, DepthSortedRenderer, renderWhen
│  │  │  ├─ common/        # CameraRenderAPI, ScreenRenderAPI and the static canvas helpers
│  │  │  └─ effects/       # IEffectRenderer
│  │  └─ audio/            # ISoundPlayer, IContinuousSoundPlayer
│  ├─ math/                # Vector2, collision, geometry, smoothDamp
│  └─ utils/               # nextId, random, randomSign (simulation-safe)
├─ session/                # lobby, seats, joining, pause, the clock (see ../session/)
├─ games/<game>/           # one folder per game, same inner layout as the engine plus its GameDefinition
└─ app/                    # the shell: home page, game registry, the page games run in (index.html)
```
