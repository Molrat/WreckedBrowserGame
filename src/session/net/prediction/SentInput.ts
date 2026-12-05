import type { SeatPad } from '@/session/net/SeatPad';

// One simulation step of a client during a match: its controllers, and the number of the input message
// that carried them to the host.
export type SentInput = {
  seq: number;
  inputs: SeatPad[];
};
