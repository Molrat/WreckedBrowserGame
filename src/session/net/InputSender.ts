import type { ClientState } from '@/session/state/ClientState';
import type { SessionState } from '@/session/state/SessionState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { RelayConnection } from '@/session/net/RelayConnection';
import type { SeatPad } from '@/session/net/SeatPad';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';

// Unchanged input is still resent this often, as a keep-alive for held buttons.
const RESEND_SECONDS = 0.25;

// A client's side of input: sends the host its seats' controllers whenever they change.
export class InputSender {
  private last = '';
  private sinceSent = 0;

  constructor(private readonly relay: RelayConnection) {}

  update(session: SessionState, client: ClientState, devices: LocalDevices, seconds: number): void {
    const inputs: SeatPad[] = [];
    for (const binding of client.bindings) {
      if (!session.seats.some(s => s.seatId === binding.seatId)) continue;
      const inMenu = client.pauseMenu?.seatId === binding.seatId;
      const pad = (!inMenu && devices.find(binding.deviceId)) || createNeutralGamepad(binding.seatId);
      inputs.push({ seatId: binding.seatId, pad });
    }
    const json = JSON.stringify(inputs);
    this.sinceSent += seconds;
    if (inputs.length === 0 || (json === this.last && this.sinceSent < RESEND_SECONDS)) return;
    this.relay.send({ type: 'toHost', payload: { type: 'input', inputs } });
    this.last = json;
    this.sinceSent = 0;
  }
}
