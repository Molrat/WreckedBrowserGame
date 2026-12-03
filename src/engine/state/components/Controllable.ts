import type { GamepadState } from '@/engine/state/input/GamepadState';

// An entity driven by one player seat. AssignButtonsToPlayerSystem copies the seat's input here every step.
export type Controllable = {
  seatId: string;
  currentGamepad: GamepadState;
  previousGamepad: GamepadState;
};
