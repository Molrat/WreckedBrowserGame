import type { EngineState } from '@/engine/core/EngineState';
import type { ISeatInputRouter } from '@/session/input/ISeatInputRouter';
import type { SessionState } from '@/session/state/SessionState';
import type { ClientState } from '@/session/state/ClientState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { isPlayingSeat } from '@/session/host/isPlayingSeat';

// Feeds every playing seat from the local device bound to it. A seat without a device gets neutral input.
export class SessionSeatRouter implements ISeatInputRouter {
  private swallowHeld = false;

  constructor(
    private readonly session: SessionState,
    private readonly client: ClientState,
    private readonly devices: LocalDevices,
  ) {}

  // After a pause, buttons still held from the menu must not count as new presses in the game.
  swallowHeldButtons(): void {
    this.swallowHeld = true;
  }

  route(state: EngineState): void {
    for (const seat of this.session.seats.filter(isPlayingSeat)) {
      const binding = this.client.bindings.find(b => b.seatId === seat.seatId);
      const pad = (binding && this.devices.find(binding.deviceId)) ?? createNeutralGamepad(seat.seatId);
      const input = state.seatInputs.find(s => s.seatId === seat.seatId);
      const connected = seat.status !== 'disconnected';
      if (input) {
        input.current = { ...pad };
        input.connected = connected;
        if (this.swallowHeld) input.previous = { ...pad };
      } else {
        state.seatInputs.push({ seatId: seat.seatId, connected, current: { ...pad }, previous: { ...pad } });
      }
    }
    this.swallowHeld = false;
  }
}
