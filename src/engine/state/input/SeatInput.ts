import type { GamepadState } from '@/engine/state/input/GamepadState';

// The input of one player seat for one simulation step. A seat is one player on one device;
// the session decides which device (local or remote) feeds which seat.
export type SeatInput = {
  seatId: string;
  connected: boolean;       // false while the seat's device or connection is gone
  current: GamepadState;
  previous: GamepadState;   // the input of the previous step, for "just pressed" checks
};
