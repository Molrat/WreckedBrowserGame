import type { GamepadState } from "@/engine/state/input/GamepadState";

// Every on/off button on a gamepad (sticks and triggers excluded).
export type GamepadButton = {
  [K in keyof GamepadState]: GamepadState[K] extends boolean ? K : never;
}[keyof GamepadState];

export const GAMEPAD_BUTTONS: readonly GamepadButton[] = [
  'triangle', 'cross', 'square', 'circle',
  'l1', 'r1', 'l2', 'r2', 'l3', 'r3',
  'dpadUp', 'dpadDown', 'dpadLeft', 'dpadRight',
  'start', 'select', 'home',
];

// True on the frame the button goes down. A missing previous state counts as "not held".
export function justPressed(current: GamepadState, previous: GamepadState | undefined, button: GamepadButton): boolean {
  return current[button] && !(previous?.[button] ?? false);
}

// True when any button went down this frame. Without a previous state nothing counts as pressed.
export function anyButtonJustPressed(current: GamepadState, previous: GamepadState | undefined): boolean {
  if (!previous) return false;
  return GAMEPAD_BUTTONS.some(button => justPressed(current, previous, button));
}
