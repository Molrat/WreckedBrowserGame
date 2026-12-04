import type { GamepadState } from '@/engine/state/input/GamepadState';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';

type Button = 'triangle' | 'cross' | 'square' | 'circle' | 'l1' | 'r1' | 'l2' | 'r2' | 'l3' | 'r3'
  | 'dpadUp' | 'dpadDown' | 'dpadLeft' | 'dpadRight' | 'start' | 'select' | 'home';

// Bit i of the mask is BUTTONS[i]. Only ever append: both sides must agree on the order.
const BUTTONS: readonly Button[] = ['triangle', 'cross', 'square', 'circle', 'l1', 'r1', 'l2', 'r2', 'l3', 'r3',
  'dpadUp', 'dpadDown', 'dpadLeft', 'dpadRight', 'start', 'select', 'home'];
const PACKED_LENGTH = 7;

const round = (value: number) => Math.round(value * 1000) / 1000;
const clamp = (value: number, min: number) => Math.min(1, Math.max(min, value));

// A controller as a short array of numbers (see PackedSeatPad).
export function packPad(pad: GamepadState): number[] {
  const mask = BUTTONS.reduce((bits, button, i) => (pad[button] ? bits | (1 << i) : bits), 0);
  return [mask, pad.leftStick.x, pad.leftStick.y, pad.rightStick.x, pad.rightStick.y, pad.leftTrigger, pad.rightTrigger].map(round);
}

// Reads what a client sent. Returns null for anything that isn't a packed controller; values are clamped.
export function unpackPad(id: string, packed: unknown): GamepadState | null {
  if (!Array.isArray(packed) || packed.length !== PACKED_LENGTH || !packed.every(Number.isFinite)) return null;
  const [mask, lx, ly, rx, ry, lt, rt] = packed as number[];
  const pad = createNeutralGamepad(id);
  BUTTONS.forEach((button, i) => { pad[button] = (mask & (1 << i)) !== 0; });
  pad.leftStick = { x: clamp(lx, -1), y: clamp(ly, -1) };
  pad.rightStick = { x: clamp(rx, -1), y: clamp(ry, -1) };
  pad.leftTrigger = clamp(lt, 0);
  pad.rightTrigger = clamp(rt, 0);
  return pad;
}
