import type { SessionCommand } from '@/session/commands/SessionCommand';
import type { SeatPad } from '@/session/net/SeatPad';

// What a client sends its host, inside the relay's 'toHost' message.
export type ClientToHost =
  | { type: 'command'; command: SessionCommand }
  | { type: 'input'; seq: number; inputs: SeatPad[] };   // seq counts up, so the host can say what it has seen
