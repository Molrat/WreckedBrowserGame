import type { SessionCommand } from '@/session/commands/SessionCommand';
import type { PackedSeatPad } from '@/session/net/PackedSeatPad';

// What a client sends its host, inside the relay's 'toHost' message.
export type ClientToHost =
  | { type: 'command'; command: SessionCommand }
  | { type: 'input'; seq: number; inputs: PackedSeatPad[] };   // seq counts up, so the host can say what it has seen
