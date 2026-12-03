# 6. Input

Devices are read **only** by input injectors at the start of each frame. After that, input is ordinary state.

## Input injectors

```ts
export interface IInputInjector<S extends EngineState = EngineState> {
  injectInputIntoState(state: S): void;
}
```

| Injector | Writes |
|----------|--------|
| `ControllersInjector(provider)` | `state.input.gamePads`: one `GamepadState` per connected controller |
| `AspectRatioInjector` | `state.aspectRatio`: window width / height |

`ControllersInjector` takes an `IGamepadProvider`. Use `CombinedGamepadProvider([new WebHIDGamepadProvider(), new BrowserGamepadProvider()])`: WebHID (up to 8 PlayStation controllers, work in progress) with the browser Gamepad API (up to 4) as fallback.

A new device (keyboard, touch, mouse) gets a new injector that writes into state. Systems never read `window`, `navigator` or DOM events.

## Gamepad state

`GamepadState` ([GamepadState.ts](../../../src/engine/state/input/GamepadState.ts)) uses PlayStation names for every controller:
- sticks: `leftStick`, `rightStick` (`x`, `y` in -1..1)
- triggers: `leftTrigger`, `rightTrigger` (0..1)
- buttons (boolean): `cross`, `circle`, `square`, `triangle`, `l1`, `r1`, `l2`, `r2`, `l3`, `r3`, `dpadUp/Down/Left/Right`, `start`, `select`, `home`

Xbox mapping: A = `cross`, B = `circle`, X = `square`, Y = `triangle`.

## Current vs previous

State keeps two snapshots: `state.input.gamePads` (this frame) and `state.input.previousGamepads` (last frame). `SetPreviousButtonsSystem` copies current → previous and **must be the last system**.

Detect a press with the helpers in [gamepadButtons.ts](../../../src/engine/state/input/gamepadButtons.ts):

```ts
import { justPressed, anyButtonJustPressed } from '@/engine/state/input/gamepadButtons';

if (justPressed(pad, prev, 'cross')) { /* fires once per press */ }
```

Never compare `pad.cross && !prev.cross` by hand.

## Players and controllers

- An entity controlled by a gamepad has the `Controllable` component: `controllerId`, `currentGamepad`, `previousGamepad`.
- `AssignButtonsToPlayerSystem` copies the matching pad from `state.input` onto each `Controllable` entity every frame.
- A game turns buttons into **intent** in its own system (e.g. `GamepadActionIntentSystem` fills the engine's `ActionIntent` component: `firePressed`, `fireHeld`, `boostLeft`, ...). Gameplay systems read the intent, not the buttons, so AI players or replays can fill the same component.
- Menus (before players exist) read `state.input.gamePads` / `previousGamepads` directly.
