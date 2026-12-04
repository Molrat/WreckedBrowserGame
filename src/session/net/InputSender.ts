import type { ClientState } from '@/session/state/ClientState';
import type { SessionState } from '@/session/state/SessionState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { RelayConnection } from '@/session/net/RelayConnection';
import type { SeatPad } from '@/session/net/SeatPad';
import type { SentInput } from '@/session/net/prediction/SentInput';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { packPad } from '@/session/net/padPacking';

// Outside a match, unchanged input is still resent this often, as a keep-alive for held buttons.
const RESEND_SECONDS = 0.25;
// During a match input goes out every simulation step (at most), so the host can confirm each one for prediction.
const IN_GAME_SECONDS = 1 / 60 - 0.002;

// A client's side of input: sends the host its seats' controllers, numbered so the host can acknowledge them.
export class InputSender {
  private last = '';
  private sinceSent = 0;
  private seq = 0;

  constructor(private readonly relay: RelayConnection) {}

  // Returns this frame's input and the number of the last message that carried it.
  update(session: SessionState, client: ClientState, devices: LocalDevices, seconds: number): SentInput {
    const inputs: SeatPad[] = [];
    for (const binding of client.bindings) {
      if (!session.seats.some(s => s.seatId === binding.seatId)) continue;
      const inMenu = client.pauseMenu?.seatId === binding.seatId;
      const pad = (!inMenu && devices.find(binding.deviceId)) || createNeutralGamepad(binding.seatId);
      inputs.push({ seatId: binding.seatId, pad });
    }
    const packed = inputs.map(({ seatId, pad }) => ({ seatId, pad: packPad(pad) }));
    const json = JSON.stringify(packed);
    this.sinceSent += seconds;
    const interval = session.phase === 'inGame' ? IN_GAME_SECONDS : RESEND_SECONDS;
    const due = json !== this.last || this.sinceSent >= interval;
    if (inputs.length > 0 && due) {
      this.seq += 1;
      this.relay.send({ type: 'toHost', payload: { type: 'input', seq: this.seq, inputs: packed } });
      this.last = json;
      this.sinceSent = 0;
    }
    return { seq: this.seq, inputs };
  }
}
