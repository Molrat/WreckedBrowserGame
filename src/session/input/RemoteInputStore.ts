import type { GamepadState } from '@/engine/state/input/GamepadState';
import type { SeatPad } from '@/session/net/SeatPad';

// Inputs waiting beyond this many mean the host has fallen behind a client: one is skipped per step to catch up.
const CATCH_UP_ABOVE = 4;
// Never keep more than this many (between matches nothing is used).
const MAX_QUEUED = 8;

type QueuedInput = { seq: number; pads: SeatPad[] };

// The input remote clients sent the host. During a match a client sends one input per simulation step of its
// own; the host uses exactly one per step of its own (nextStep), so a client's prediction can replay the same
// input on the same steps. When nothing new has come in, the last input is used again.
export class RemoteInputStore {
  private readonly pads = new Map<string, GamepadState>();     // per seat: the input in use
  private readonly queues = new Map<string, QueuedInput[]>();  // per client: inputs not used yet
  private readonly acks: Record<string, number> = {};          // per client: the seq of the input in use

  push(clientId: string, seq: number, pads: SeatPad[]): void {
    const queue = this.queues.get(clientId) ?? [];
    if (queue.length > 0 && seq <= queue[queue.length - 1].seq) return;
    queue.push({ seq, pads });
    if (queue.length > MAX_QUEUED) queue.shift();
    this.queues.set(clientId, queue);
  }

  // Before every simulation step: each client's next input comes into use.
  nextStep(): void {
    for (const [clientId, queue] of this.queues) {
      if (queue.length > CATCH_UP_ABOVE) queue.shift();
      const next = queue.shift();
      if (next) this.use(clientId, next);
    }
  }

  // A match starts or resumes: what queued up meanwhile is old. Only the newest input counts.
  skipQueued(): void {
    for (const [clientId, queue] of this.queues) {
      const newest = queue.pop();
      if (newest) this.use(clientId, newest);
      queue.length = 0;
    }
  }

  get(seatId: string): GamepadState | undefined {
    return this.pads.get(seatId);
  }

  // Per client: the last input seq the game has used.
  get inputAcks(): Record<string, number> {
    return { ...this.acks };
  }

  forget(clientId: string): void {
    this.queues.delete(clientId);
    delete this.acks[clientId];
  }

  private use(clientId: string, input: QueuedInput): void {
    for (const { seatId, pad } of input.pads) this.pads.set(seatId, pad);
    this.acks[clientId] = input.seq;
  }
}
