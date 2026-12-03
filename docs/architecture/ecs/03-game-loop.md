# 3. The game loop

The engine has no clock. It offers two parts that the game builds in its `GameInstance`, and the session layer drives them:

- **`Simulation<S, E>`** ([Simulation.ts](../../../src/engine/core/Simulation.ts)) advances the game by one **fixed step** of 1/60 s: `step(state, dt)` runs the systems and returns the events they emitted. It touches no devices, timers or DOM, so it can run anywhere (a Web Worker, a test, a server).
- **`Presentation<S, E>`** ([Presentation.ts](../../../src/engine/core/Presentation.ts)) shows the state once per display frame: `present(state, events, frameDt, previousPoses, alpha)`.
- The session's **`SessionLoop`** ([SessionLoop.ts](../../../src/session/runtime/SessionLoop.ts)) owns the clock for a game simulated on this machine; its `GameStepper` uses a `FixedStepAccumulator` to turn real time into whole steps. See [../session/runtime.md](../session/runtime.md) for the whole frame.

## One display frame

```
steps = accumulator.advance(seconds since last frame)       0, 1 or more (capped at 5)

for each step:
  1. Seats      router.route(state)                             devices      → state.seatInputs
  2. Update     previousPoses = capturePoses(state.entities)
                simulation.step(state, 1/60)                    sim state    → sim state (+ events)
                  state.time.total += dt
                  systems[i].update(state, eventBus, dt)

once:
  3. Present    entities drawn alpha of the way between previousPoses and now (pose interpolation)
                viewSystems[i].update(state, …, frameDt)        sim state    → local state (camera)
                cameraDraw.beginFrame(state.camera)
                renderers[i].render(state, cameraDraw)          state        → canvas (world, meters)
                screenRenderers[i].render(state, screenDraw)    state        → canvas (screen, pixels)
                entities put back exactly where the simulation left them
                continuousSoundPlayers[i].play(state)           state        → audio
                soundPlayers[i].play(events)                    events       → audio
                effectRenderers[i].render(events)               events       → canvas (on top)
```

The events of every step in the frame are handed out together. Each stage only sees what's in the table: renderers and continuous sound players get state; sound players and effect renderers get events only.

## Consequences

- **The simulation runs at 60 steps per second on every display.** On a 144 Hz screen most frames run no step; pose interpolation keeps movement smooth. Never make gameplay depend on the display frame rate.
- **View systems** (the camera) run once per frame with the real frame time and may only change local state.
- **Draw order** is: world renderers (in array order), then screen renderers, then effects. Effects always draw on top of everything.
- **Nobody clears the canvas automatically.** The first renderer that draws in a frame must call `draw.clear()` and `draw.fillBackground(...)`. In Void Racer that's `WorldBackgroundRenderer` during play, and each full-screen menu renderer when its menu is open.
- **Events live for exactly one frame.** They're handed out once, after rendering. Effect renderers that animate over time must copy what they need into their own private state (see [05-events-effects-sound.md](05-events-effects-sound.md)).
- **System order is gameplay logic.** The typical order in `createSystems()`:
  1. menu / round flow systems
  2. `AssignButtonsToPlayerSystem` (copies seat input onto `Controllable` entities), then intent systems
  3. control → forces (driving, boost)
  4. `KinematicMotionSystem`, `CollisionSystem`
  5. `MovementSystem` (applies forces and impulses, integrates, clears them)
  6. weapons, lifespan, damage
  7. level progression, death
  8. **`SetPreviousButtonsSystem` must be last**, or "just pressed" detection breaks.
- Forces and impulses are pushed onto `Movable.forces` / `Movable.impulses` by any system **before** `MovementSystem`, which consumes and clears them.

## Gating by game phase

The simulation has no notion of menus, pause or rounds. The game gates systems and renderers with conditions on its own state:

```ts
const isPlaying = (s: GameState) => s.ui.openMenu === null;
const whenPlaying = (system: ISystem<GameState, GameEvent>) => runWhen(isPlaying, system);

const systems = [
  new InbetweenLevelsMenuSystem(),     // checks state.ui.openMenu itself
  whenPlaying(new WeaponPickupSystem(MAX_WEAPONS_PER_CARRIER)),
  // ...
];
const renderers = [
  renderWhen(isPlaying, new DepthSortedRenderer()),
];
```

- `runWhen(condition, system)` for systems, `renderWhen(condition, renderer)` for world renderers.
- Game systems and screen renderers that belong to one phase may instead return early: `if (state.ui.openMenu !== 'settingsMenu') return;`.
