import type { GamepadState } from '@/engine/state/input/GamepadState';

// Raw device input on this client. Systems never read it: the session copies it into seat inputs.
export type InputState = {
  gamePads: GamepadState[];
  keyPressed: boolean;      // a keyboard key went down since the last frame
};
