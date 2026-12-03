# 6. Input

Devices are read **only** by input injectors, before every simulation step. After that, input is ordinary state.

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
| `KeyPressInjector` | `state.input.keyPressed`: a key went down since the last step |

`ControllersInjector` takes an `IGamepadProvider`. Use `CombinedGamepadProvider([new WebHIDGamepadProvider(), new BrowserGamepadProvider()])`: WebHID (up to 8 PlayStation controllers, work in progress) with the browser Gamepad API (up to 4) as fallback.

A new device (keyboard, touch, mouse) gets a new injector that writes into state. Systems never read `window`, `navigator` or DOM events.

## Gamepad state

`GamepadState` ([GamepadState.ts](../../../src/engine/state/input/GamepadState.ts)) uses PlayStation names for every controller:
- sticks: `leftStick`, `rightStick` (`x`, `y` in -1..1)
- triggers: `leftTrigger`, `rightTrigger` (0..1)
- buttons (boolean): `cross`, `circle`, `square`, `triangle`, `l1`, `r1`, `l2`, `r2`, `l3`, `r3`, `dpadUp/Down/Left/Right`, `start`, `select`, `home`

Xbox mapping: A = `cross`, B = `circle`, X = `square`, Y = `triangle`.

## Seats: how input reaches systems

Systems never read devices or `state.input`. Input reaches them through **seats**:

```
devices ──LocalDevices──► seat bindings ──SessionSeatRouter──► state.seatInputs (simulation) ──► systems
```

- A **seat** is one player on one device. `state.seatInputs` holds one `SeatInput` per seat ([SeatInput.ts](../../../src/engine/state/input/SeatInput.ts)): `seatId`, `connected`, `current`, `previous`.
- The **seat router** (an `ISeatInputRouter` in `src/session/input/`) fills `seatInputs` before every step. It decides which device feeds which seat, so the same systems work for local pads and, later, for players on other machines. `SessionSeatRouter` feeds each playing seat from the local controller bound to it in the lobby (neutral input if there is none).
- A seat whose device disappears stays in `seatInputs` with `connected: false` and its last input.

## Current vs previous

Each seat keeps two snapshots: `current` (this step) and `previous` (last step). `SetPreviousButtonsSystem` copies current → previous and **must be the last system**.

Detect a press with the helpers in [gamepadButtons.ts](../../../src/engine/state/input/gamepadButtons.ts):

```ts
import { justPressed, anyButtonJustPressed } from '@/engine/state/input/gamepadButtons';

if (justPressed(seat.current, seat.previous, 'cross')) { /* fires once per press */ }
```

Never compare `pad.cross && !prev.cross` by hand.

## Players and controllers

- An entity controlled by a player has the `Controllable` component: `seatId`, `currentGamepad`, `previousGamepad`.
- `AssignButtonsToPlayerSystem` copies the matching seat's input onto each `Controllable` entity every step.
- A game turns buttons into **intent** in its own system (e.g. `GamepadActionIntentSystem` fills the engine's `ActionIntent` component: `firePressed`, `fireHeld`, `boostLeft`, ...). Gameplay systems read the intent, not the buttons, so AI players or replays can fill the same component.
- Before a match there are no players: joining and the lobby are the session's (see [../session/seats-and-flow.md](../session/seats-and-flow.md)).
