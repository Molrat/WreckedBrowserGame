import type { SeatPad } from '@/session/net/SeatPad';

// A client's controllers in one frame, and the number of the last input message the host will get.
export type SentInput = {
  seq: number;
  inputs: SeatPad[];
};
