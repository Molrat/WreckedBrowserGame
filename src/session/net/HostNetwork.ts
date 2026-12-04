import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { RelayServerMessage } from '@/protocol/relay/RelayServerMessage';
import type { RoomAnnouncement } from '@/protocol/relay/RoomAnnouncement';
import type { HostToClient } from '@/session/net/HostToClient';
import type { SessionHost } from '@/session/host/SessionHost';
import type { RelayConnection } from '@/session/net/RelayConnection';
import type { RemoteInputStore } from '@/session/input/RemoteInputStore';
import { SnapshotEncoder } from '@/session/net/SnapshotEncoder';
import { readClientMessage } from '@/session/net/readClientMessage';
import { isCommandAllowed } from '@/session/net/isCommandAllowed';
import { unpackPad } from '@/session/net/padPacking';

export const SNAPSHOT_SECONDS = 1 / 20;

// The host's side of an online game: takes remote commands and input, and sends clients the
// session state and game snapshots.
export class HostNetwork<S extends EngineState, E extends AnyEvent> {
  private readonly encoder = new SnapshotEncoder();
  private events: E[] = [];
  private sinceSnapshot = 0;
  private lastSession = '';
  private lastAnnouncement = '';
  private readonly inputAcks: Record<string, number> = {};

  constructor(
    private readonly relay: RelayConnection,
    private readonly host: SessionHost<S, E>,
    private readonly remote: RemoteInputStore,
    private readonly announce: () => RoomAnnouncement,
  ) {
    relay.onMessage(message => this.receive(message));
  }

  // Once per frame, after the host updated and the game stepped.
  afterFrame(events: E[], seconds: number): void {
    this.events.push(...events);
    this.sinceSnapshot += seconds;
    if (this.sinceSnapshot < SNAPSHOT_SECONDS) return;
    this.sinceSnapshot = 0;
    this.toClients({ type: 'snapshot', snapshot: this.encoder.encode(this.host.state, this.events), inputAcks: this.inputAcks });
    this.events = [];
    // The session goes out at the same rate: its timers (countdowns, lost seats) change every frame.
    const session = JSON.stringify(this.host.session);
    if (session !== this.lastSession) this.toClients({ type: 'session', session: this.host.session });
    this.lastSession = session;
    const announcement = JSON.stringify(this.announce());
    if (announcement !== this.lastAnnouncement) this.relay.send({ type: 'updateRoom', room: this.announce() });
    this.lastAnnouncement = announcement;
  }

  private receive(message: RelayServerMessage): void {
    if (message.type === 'peerJoined') {
      this.toClients({ type: 'session', session: this.host.session }, message.clientId);
      const keyframe = new SnapshotEncoder().encode(this.host.state, [], true);
      this.toClients({ type: 'snapshot', snapshot: keyframe, inputAcks: this.inputAcks }, message.clientId);
    } else if (message.type === 'peerLeft') {
      delete this.inputAcks[message.clientId];
      for (const seat of this.host.session.seats.filter(s => s.clientId === message.clientId)) {
        this.host.apply({ type: 'disconnect', seatId: seat.seatId });
      }
    } else if (message.type === 'fromClient') {
      this.fromClient(message.clientId, message.payload);
    }
  }

  private fromClient(clientId: string, payload: unknown): void {
    const message = readClientMessage(payload);
    if (message?.type === 'command' && isCommandAllowed(this.host.session, clientId, message.command)) {
      this.host.apply(message.command);
    } else if (message?.type === 'input') {
      this.inputAcks[clientId] = Math.max(this.inputAcks[clientId] ?? 0, message.seq);
      for (const { seatId, pad } of message.inputs) {
        const own = this.host.session.seats.some(s => s.seatId === seatId && s.clientId === clientId);
        const unpacked = own ? unpackPad(seatId, pad) : null;
        if (unpacked) this.remote.set(seatId, unpacked);
      }
    }
  }

  private toClients(message: HostToClient, clientId?: string): void {
    this.relay.send({ type: 'toClients', payload: message, clientId });
  }
}
