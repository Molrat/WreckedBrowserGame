import type { GamepadState } from '@/engine/state/input/GamepadState';

// A gamepad with nothing pressed and the sticks centred.
export function createNeutralGamepad(id: string): GamepadState {
  return {
    id,
    leftStick: { x: 0, y: 0 },
    rightStick: { x: 0, y: 0 },
    leftTrigger: 0,
    rightTrigger: 0,
    triangle: false, cross: false, square: false, circle: false,
    l1: false, r1: false, l2: false, r2: false, l3: false, r3: false,
    dpadUp: false, dpadDown: false, dpadLeft: false, dpadRight: false,
    start: false, select: false, home: false,
  };
}
