import type { GamepadState } from '@/engine/state/input/GamepadState';

// The latest controller state each remote seat's client sent the host.
export class RemoteInputStore {
  private readonly pads = new Map<string, GamepadState>();

  set(seatId: string, pad: GamepadState): void {
    this.pads.set(seatId, pad);
  }

  get(seatId: string): GamepadState | undefined {
    return this.pads.get(seatId);
  }
}
