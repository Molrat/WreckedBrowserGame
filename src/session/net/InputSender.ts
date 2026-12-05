import type { ClientState } from '@/session/state/ClientState';
import type { SessionState } from '@/session/state/SessionState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { RelayConnection } from '@/session/net/RelayConnection';
import type { SeatPad } from '@/session/net/SeatPad';
import type { SentInput } from '@/session/net/prediction/SentInput';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { FixedStepAccumulator } from '@/engine/core/FixedStepAccumulator';
import { packPad } from '@/session/net/padPacking';

// Outside a match, unchanged input is still resent this often, as a keep-alive for held buttons.
const RESEND_SECONDS = 0.25;

// A client's side of input: sends the host its seats' controllers, numbered so the host can acknowledge them.
// During a match it keeps the simulation's step clock: one input per step, which the host uses for exactly
// one step of its own, so prediction can replay the same input on the same steps.
export class InputSender {
  private readonly clock = new FixedStepAccumulator();
  private last = '';
  private sinceSent = 0;
  private seq = 0;

  constructor(private readonly relay: RelayConnection) {}

  // How far real time is between the last step and the next one, 0..1.
  get alpha(): number { return this.clock.alpha; }

  // Returns the steps this frame takes (during a match), each with its input and number.
  update(session: SessionState, client: ClientState, devices: LocalDevices, seconds: number): SentInput[] {
    const inputs = this.read(session, client, devices);
    if (inputs.length === 0) return [];
    const packed = inputs.map(({ seatId, pad }) => ({ seatId, pad: packPad(pad) }));
    if (session.phase === 'inGame') {
      const steps: SentInput[] = [];
      for (let i = this.clock.advance(seconds); i > 0; i--) steps.push({ seq: this.send(packed), inputs });
      return steps;
    }
    const json = JSON.stringify(packed);
    this.sinceSent += seconds;
    if (json !== this.last || this.sinceSent >= RESEND_SECONDS) {
      this.send(packed);
      this.last = json;
      this.sinceSent = 0;
    }
    return [];
  }

  private read(session: SessionState, client: ClientState, devices: LocalDevices): SeatPad[] {
    const inputs: SeatPad[] = [];
    for (const binding of client.bindings) {
      if (!session.seats.some(s => s.seatId === binding.seatId)) continue;
      const inMenu = client.pauseMenu?.seatId === binding.seatId;
      const pad = (!inMenu && devices.find(binding.deviceId)) || createNeutralGamepad(binding.seatId);
      inputs.push({ seatId: binding.seatId, pad });
    }
    return inputs;
  }

  private send(inputs: { seatId: string; pad: number[] }[]): number {
    this.seq += 1;
    this.relay.send({ type: 'toHost', payload: { type: 'input', seq: this.seq, inputs } });
    return this.seq;
  }
}
