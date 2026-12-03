# 1. ECS: state, components, entities, queries, systems

The engine uses an Entity Component System. In this codebase that means:

| Concept | What it is | Where |
|---------|-----------|-------|
| **State** | One plain-data object holding everything about the game | `EngineState`, extended by the game's `GameState` |
| **Component** | A small `type` with a few related fields | `state/components/` |
| **Entity** | A `type` that is an intersection (`&`) of components, stored in `state.entities` | `state/entities/` |
| **Query** | A type guard `isX(e)` plus the interface `IX` it narrows to | `queries/X/` |
| **System** | A class with `update(state, eventBus, dt)` that changes state | `systems/` |

## State

`EngineState` ([src/engine/core/EngineState.ts](../../../src/engine/core/EngineState.ts)) is the part of the state the engine knows about. It has two halves:

```ts
export type EngineState = EngineSimState & EngineLocalState;

// Simulation state: what systems step. In online play the host's copy is sent to every client.
export type EngineSimState = {
  entities: Identifiable[];     // every live entity
  deadEntities: Identifiable[]; // removed entities a game may want back (e.g. players between rounds)
  time: { total: number };      // seconds since start, advanced by the simulation
  seatInputs: SeatInput[];      // each player seat's input for this step (see 06-input.md)
  rngState: number;             // the random generator's state (utils/random.ts)
  nextEntityId: number;         // the id counter (utils/id.ts)
};

// Local state: belongs to one client, never sent to anyone.
export type EngineLocalState = {
  input: InputState;            // raw devices, written by input injectors
  camera: Camera;               // world-space camera, moved by CameraSystem (a view system)
  aspectRatio: number;          // window width / height, written by AspectRatioInjector
};
```

- **Systems read and write simulation state only.** Raw input reaches them through `seatInputs`, never through `state.input`.
- **Randomness and ids come from the state.** Simulation code calls `random()` from `utils/random.ts`, never `Math.random()`, and `nextId()` from `utils/id.ts`. The simulation loads their state from `rngState` / `nextEntityId` before a step and saves it after (`withSimulationContext`), so a copy of the state continues exactly the same way. Rendering and sound may use `Math.random()`.

A game extends it by intersection and adds its own fields (UI, settings, round info):

```ts
export type GameState = EngineState & {
  ui: UIState;
  settings: GameSettings;
};
```

Rules:
- State is **data only**: no classes, no methods, no functions, no `Map`/`Set`. Plain objects, arrays, strings, numbers, booleans, `null`.
- The game creates its initial state in one place (`state/StateInitializer.ts`).
- Everything that affects gameplay is in state. If two systems need to share something, it goes in state, not in a module variable or a class field.
- A system may keep a private field only for frame bookkeeping that is not gameplay (e.g. "was this menu open last frame").

## Components

A component is one small `type` in its own file. It describes one capability.

```ts
// src/engine/state/components/Damageable.ts
export type Damageable = {
  health: number;
  maxHealth: number;
};
```

- Field names must be unique across components, because queries detect components by field name (`'health' in e`).
- A marker component has one literal field, e.g. `Solid = { solid: true }`, `CameraTarget = { cameraTarget: true }`.
- A component may build on another by intersection: `Movable = Positionable & { velocity, ... }`.
- Units go in a comment: meters, m/s, radians, seconds, N, N·s.

Engine components you will reuse most: `Identifiable`, `Positionable`, `Physical` (polygon shape + colors + depth: makes it drawable), `Movable` (physics body), `Solid` (collides), `Kinematic` (scripted mover with infinite mass), `Damageable`, `Damaging`, `Controllable`, `ActionIntent`, `CameraTarget`, `Targetable`, `Textable`, `WithLifeSpan`, `Mountable`, `WithAmmo`, `Boostable`.

## Entities

An entity type is **only** an intersection of components. It has no fields of its own.

```ts
// src/games/void-racer/state/entities/player/Player.ts
export type Player =
  Identifiable & Physical & Movable & Controllable & WithCarState & Damageable
  & Scorable & Boostable & Solid & Targetable & CameraTarget & ActionIntent;
```

- Every entity is `Identifiable`; create ids with `nextId()` from `@/engine/utils/id`.
- Entities are created by **factories** (`state/entities/Factories/`) that return plain objects.
- To add an entity: `state.entities.push(entity)`. To remove: reassign `state.entities = state.entities.filter(...)`.
- Entity types are used by factories and the state initializer. **Systems and renderers never import entity types**; they use queries.

## Queries

A query is a folder with exactly two files:

```ts
// queries/Kinematic/IKinematic.ts: the view a system gets
export interface IKinematic extends Identifiable, Positionable, Kinematic {}

// queries/Kinematic/isKinematic.ts: the type guard
export function isKinematic(e: Identifiable): e is IKinematic {
  return 'kinematic' in e && 'position' in e && 'velocity' in e && 'angularVelocity' in e;
}
```

Rules:
- The guard takes `Identifiable` and returns `e is IX`.
- It checks **every component the interface needs** with `'field' in e`, at least one distinctive field per component. Checking too little lets the wrong entity through.
- `IX` extends component types and `Identifiable`. Add fields directly on `IX` only when they are already guaranteed by the guard's checks.
- Engine queries live in `src/engine/queries/`; game-specific ones in `src/games/<game>/queries/`.

## Systems

A system implements `ISystem<S, E>` ([src/engine/core/ISystem.ts](../../../src/engine/core/ISystem.ts)):

```ts
export interface ISystem<S extends EngineState = EngineState, E extends AnyEvent = EngineEvent> {
  update(state: S, eventBus: EventBus<E>, dt: number): void;
}
```

```ts
export class MovementSystem implements ISystem {
  update(state: EngineState, eventBus: EventBus, dt: number) {
    for (const e of state.entities.filter(isMovable)) {
      this.integrate(e, dt);
    }
  }
  private integrate(e: IMovable, dt: number): void {
    e.position.x += e.velocity.x * dt;
    e.position.y += e.velocity.y * dt;
    e.orientation += e.angularVelocity * dt;
  }
}
```

Rules:
- **Filter only with queries.** No `'field' in e` checks or casts inside systems.
- **Private methods take the query interface** (`IMovable`), never an entity type (`Player`) or an intersection.
- Systems mutate state in place and may `emit` events. They never draw, play sound or read devices.
- `dt` is in seconds and is capped at 0.033 by the loop.
- Systems run **in the order of the `systems` array** in the game's `createSystems()`, one after another, every frame. Order matters (see [03-game-loop.md](03-game-loop.md)).
- Engine systems are generic: they take `EngineState` and emit only `EngineEvent`s. Game systems use the game's aliases (see below).
- Split heavy logic into injected helper classes ("computers") with an interface, e.g. `CollisionSystem(new SimpleCollisionComputer(config))`. The system orchestrates, the computer calculates.
- Pause or gate a system from the game with `runWhen(condition, system)` ([src/engine/core/runWhen.ts](../../../src/engine/core/runWhen.ts)). Engine systems never check game things like menus.

### Game-side aliases

Each game defines two one-line aliases so its systems don't repeat the generics:

```ts
// games/<game>/systems/ISystem.ts
export type ISystem = EngineSystem<GameState, GameEvent>;
// games/<game>/events/EventBus.ts
export type EventBus = EngineEventBus<GameEvent>;
```

A game system then looks like this:

```ts
export class CountdownSystem implements ISystem {
  update(state: GameState, eventBus: EventBus, dt: number): void { /* ... */ }
}
```
