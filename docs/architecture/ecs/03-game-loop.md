# 3. The game loop

`GameLoop<S, E>` ([src/engine/core/GameLoop.ts](../../../src/engine/core/GameLoop.ts)) runs once per `requestAnimationFrame`. The game builds every part in its `main.ts` and passes them in; the loop only calls them in a fixed order.

## One frame

```
dt = min(0.033, seconds since last frame)

1. Input        inputInjectors[i].injectInputIntoState(state)      devices  → state
2. Update       state.time.total += dt
                systems[i].update(state, eventBus, dt)              state    → state (+ events)
3. Render       cameraDraw.beginFrame(state.camera)
                renderers[i].render(state, cameraDraw)              state    → canvas (world, meters)
                screenRenderers[i].render(state, screenDraw)        state    → canvas (screen, pixels)
4. Music        continuousSoundPlayers[i].play(state)               state    → audio
5. Events       events = eventBus.drain()
                soundPlayers[i].play(events)                        events   → audio
                effectRenderers[i].render(events)                   events   → canvas (on top)
```

Each stage only sees what's in the table: renderers and continuous sound players get state; sound players and effect renderers get events only.

## Consequences

- **Draw order** is: world renderers (in array order), then screen renderers, then effects. Effects always draw on top of everything.
- **Nobody clears the canvas automatically.** The first renderer that draws in a frame must call `draw.clear()` and `draw.fillBackground(...)`. In Void Racer that's `WorldBackgroundRenderer` during play, and each full-screen menu renderer when its menu is open.
- **Events live for exactly one frame.** They're drained after rendering and handed out once. Effect renderers that animate over time must copy what they need into their own private state (see [05-events-effects-sound.md](05-events-effects-sound.md)).
- **System order is gameplay logic.** The typical order in `main.ts`:
  1. menu / round flow systems
  2. `AssignButtonsToPlayerSystem` (copies gamepads onto `Controllable` entities), then intent systems
  3. camera
  4. control → forces (driving, boost)
  5. `KinematicMotionSystem`, `CollisionSystem`
  6. `MovementSystem` (applies forces and impulses, integrates, clears them)
  7. weapons, lifespan, damage
  8. level progression, death
  9. **`SetPreviousButtonsSystem` must be last**, or "just pressed" detection breaks.
- Forces and impulses are pushed onto `Movable.forces` / `Movable.impulses` by any system **before** `MovementSystem`, which consumes and clears them.

## Gating by game phase

The loop has no notion of menus, pause or rounds. The game gates systems and renderers with conditions on its own state:

```ts
const isPlaying = (s: GameState) => s.ui.openMenu === null;
const whenPlaying = (system: ISystem<GameState, GameEvent>) => runWhen(isPlaying, system);

const systems = [
  new StartMenuSystem(),               // checks state.ui.openMenu itself
  whenPlaying(new WeaponPickupSystem(MAX_WEAPONS_PER_CARRIER)),
  // ...
];
const renderers = [
  renderWhen(isPlaying, new DepthSortedRenderer()),
];
```

- `runWhen(condition, system)` for systems, `renderWhen(condition, renderer)` for world renderers.
- Game systems and screen renderers that belong to one phase may instead return early: `if (state.ui.openMenu !== 'settingsMenu') return;`.
