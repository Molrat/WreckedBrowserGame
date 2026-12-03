# 2. `type` vs `interface`

One rule decides it: **data is a `type`; a view or a contract is an `interface`.**

## Use `type` for data

Anything that is just fields and gets stored, sent or configured:

| Kind | Examples |
|------|----------|
| State and its slices | `EngineState`, `GameState`, `UIState`, `GameSettings`, `InputState`, `GamepadState`, `Camera` |
| Components | `Movable`, `Damageable`, `Solid`, `ActionIntent` |
| Entities | `Player`, `Projectile`, `Weapon` (intersections of components) |
| Events | `EngineEvent`, `GameEvent` (discriminated unions on `type`) |
| Values and records | `Vector2`, `LinkRect`, `BoundingBox`, `CollisionBody`, `CollisionResult`, `FireResult` |
| Config / tuning objects | the shape of constants passed to systems and computers |
| Private visual state of an effect renderer | `EffectsState` |
| Unions, literal sets, mapped types | `MenuType`, `GamepadButton`, `ProjectileType` |
| Aliases of generic engine contracts | `type ISystem = EngineSystem<GameState, GameEvent>` |

Rules for types:
- Compose **only with `&`**. Never `extends` a type, never use `interface` for state.
- Names have **no `I` prefix**: `Damageable`, not `IDamageable`.
- No methods, no function-valued fields in anything stored in state.

## Use `interface` for views and contracts

There are exactly two kinds:

**1. Query views:** what a system is allowed to see of an entity.

```ts
export interface IMovable extends Positionable { velocity: Vector2; /* ... */ }
export interface ICameraTarget extends Identifiable, Positionable, CameraTarget { velocity: Vector2; }
```
- Lives in `queries/X/IX.ts` next to its guard `isX.ts`.
- Extends component **types** (TypeScript allows an interface to extend an object type).
- This is the only place a data-shaped interface is allowed.

**2. Contracts:** something with methods, implemented by a class and swappable.

| Contract | Implemented by |
|----------|----------------|
| `ISystem` | every system |
| `IRenderer`, `IScreenRenderer`, `IEffectRenderer` | world, screen and effect renderers |
| `ISoundPlayer`, `IContinuousSoundPlayer` | sound players |
| `IInputInjector`, `IGamepadProvider` | device input |
| `ICameraRenderAPI`, `IScreenRenderAPI` | `CameraRenderAPI`, `ScreenRenderAPI` |
| `ICollisionComputer`, `IProjectileFactory`, any `I...Computer` | helper classes injected into systems |
| `EventBus` | `EventQueue` |

Rules for interfaces:
- Names **start with `I`**.
- Contracts contain **methods only**, no data fields.
- Code that uses a contract depends on the interface; only the composition root (a game's `create…` factories, the shell) names the concrete class.

## Quick decision

```
Does it have methods that a class implements?          → interface (contract)
Is it the narrowed shape a query returns to a system?  → interface (query view, in queries/X/IX.ts)
Anything else?                                          → type
```

## Function signatures follow the same split

- A system's helper methods take **query interfaces** (`IMovable`), never entity types or ad-hoc intersections.
- Factories return **entity types** (`Player`, `Projectile`).
- Renderers take the **render API interface** and read state through queries.
- Never `any`. Use `unknown` plus a guard if something really is unknown.

## Existing code that breaks these rules

Don't copy these; fix them when you touch them:
- Config shapes declared as interfaces: `ICameraConfig`, the Void Racer car `I...Config` and `IWheel...` data interfaces, `PixelPolygon`. They are data and should be types without the `I` prefix.
- `NeonTextDrawer` reaches into the screen API with `(draw as any).ctx`. It should be a method on `IScreenRenderAPI` backed by a static helper.
