import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import type { ClientContext } from '@/session/client/ClientContext';
import type { HostToClient } from '@/session/net/HostToClient';
import type { RemoteClientParts } from '@/session/runtime/RemoteClientParts';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';
import { applySnapshot } from '@/session/net/applySnapshot';
import { InputSender } from '@/session/net/InputSender';
import { SNAPSHOT_SECONDS } from '@/session/net/HostNetwork';
import { buildSessionView } from '@/session/runtime/buildSessionView';
import { ClientPrediction } from '@/session/net/prediction/ClientPrediction';

const MAX_FRAME_SECONDS = 0.1;

// A client in someone else's online game. It never simulates: it shows the host's snapshots, moving
// entities smoothly between them, runs the same session menus, and sends commands and input.
export class RemoteClientLoop<S extends EngineState, E extends AnyEvent> {
  private readonly inbox: HostToClient[] = [];
  private readonly inputs: InputSender;
  private readonly prediction: ClientPrediction<S, E>;
  private readonly context: ClientContext;
  private poses: PoseSnapshot = new Map();
  private snapshotAt = 0;
  private lastTime = 0;
  private frameRequest = 0;
  private readonly unsubscribe: () => void;

  constructor(readonly parts: RemoteClientParts<S, E>) {
    this.inputs = new InputSender(parts.relay);
    this.prediction = new ClientPrediction(parts.game.simulation, parts.session, parts.clientState, parts.definition.otherSeatPrediction);
    this.unsubscribe = parts.relay.onMessage(message => {
      if (message.type === 'fromHost') this.inbox.push(message.payload as HostToClient);
      if (message.type === 'hostChanged') parts.onHostChanged(message.hostClientId, message.previousHostClientId);
    });
    this.context = {
      session: parts.session, client: parts.clientState, devices: parts.devices, settings: parts.definition.settings,
      send: command => parts.relay.send({ type: 'toHost', payload: { type: 'command', command } }),
      feedback: kind => parts.sounds.play(kind),
      exitToHome: () => parts.exitToHome(),
    };
  }

  start(): void {
    this.lastTime = performance.now();
    this.frameRequest = requestAnimationFrame(now => this.tick(now));
  }

  stop(): void {
    cancelAnimationFrame(this.frameRequest);
    this.parts.game.presentation.stop();
    this.parts.relay.close();
  }

  // Host migration: this page takes over. Applies what the previous host still sent and stops showing,
  // but keeps the connection and the game's presentation for the host loop that follows.
  handOver(): void {
    cancelAnimationFrame(this.frameRequest);
    this.unsubscribe();
    this.readInbox(performance.now());
  }

  private tick(now: number): void {
    const { state, game, devices } = this.parts;
    const seconds = Math.min(MAX_FRAME_SECONDS, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    devices.poll();
    this.parts.client.update(this.context, seconds);
    const steps = this.inputs.update(this.parts.session, this.parts.clientState, devices, seconds);
    const events = this.readInbox(now);
    this.prediction.onFrame(seconds, steps, this.inputs.alpha);
    for (const injector of this.parts.viewInjectors) injector.injectInputIntoState(state);
    const alpha = Math.min(1, (now - this.snapshotAt) / 1000 / SNAPSHOT_SECONDS);
    const shown = this.prediction.show(state, this.poses);
    game.presentation.present(state, events, seconds, shown.poses, alpha);
    shown.restore();
    const { definition, session, clientState, roomCode } = this.parts;
    const view = buildSessionView(definition, game, session, clientState, devices, state, roomCode);
    for (const screen of this.parts.screens) screen.render(view, this.parts.screenDraw);
    this.frameRequest = requestAnimationFrame(next => this.tick(next));
  }

  private readInbox(now: number): E[] {
    const events: E[] = [];
    for (const message of this.inbox.splice(0)) {
      if (message.type === 'session') {
        Object.assign(this.parts.session, message.session);
        continue;
      }
      this.poses = capturePoses(this.parts.state.entities);
      applySnapshot(this.parts.state, message.snapshot);
      // The host's events are the game's own event type; they only travel as plain data.
      events.push(...(message.snapshot.events as E[]));
      this.snapshotAt = now;
      this.prediction.onSnapshot(this.parts.state, message.inputAcks, message.seats ?? []);
    }
    return events;
  }
}
