import type { GamepadState } from '@/engine/state/input/GamepadState';

// One remote seat's controller state, sent from its client to the host.
export type SeatPad = {
  seatId: string;
  pad: GamepadState;
};
