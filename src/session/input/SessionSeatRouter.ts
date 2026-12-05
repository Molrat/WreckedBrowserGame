import type { EngineState } from '@/engine/core/EngineState';
import type { ISeatInputRouter } from '@/session/input/ISeatInputRouter';
import type { SessionState } from '@/session/state/SessionState';
import type { ClientState } from '@/session/state/ClientState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { isPlayingSeat } from '@/session/host/isPlayingSeat';
import { RemoteInputStore } from '@/session/input/RemoteInputStore';
import type { GamepadState } from '@/engine/state/input/GamepadState';

// Feeds every playing seat its input: from this page's controller bound to it, or from the remote
// client that owns it. A seat with neither gets neutral input.
export class SessionSeatRouter implements ISeatInputRouter {
  private swallowHeld = false;

  constructor(
    private readonly session: SessionState,
    private readonly client: ClientState,
    private readonly devices: LocalDevices,
    private readonly remote: RemoteInputStore = new RemoteInputStore(),
  ) {}

  // After a pause, buttons still held from the menu must not count as new presses in the game.
  swallowHeldButtons(): void {
    this.swallowHeld = true;
    this.remote.skipQueued();
  }

  // Once before every simulation step.
  route(state: EngineState): void {
    this.remote.nextStep();
    for (const seat of this.session.seats.filter(isPlayingSeat)) {
      const pad = this.padFor(seat.seatId);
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

  // A local seat reads its controller (neutral while its player is in an online pause menu);
  // any other seat reads what its client last sent.
  private padFor(seatId: string): GamepadState {
    const binding = this.client.bindings.find(b => b.seatId === seatId);
    const inMenu = this.client.role !== 'local' && this.client.pauseMenu?.seatId === seatId;
    const local = binding && !inMenu ? this.devices.find(binding.deviceId) : undefined;
    return local ?? (binding ? undefined : this.remote.get(seatId)) ?? createNeutralGamepad(seatId);
  }
}
