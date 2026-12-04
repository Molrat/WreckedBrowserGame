import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { SessionLoopParts } from '@/session/runtime/SessionLoopParts';
import type { ClientContext } from '@/session/client/ClientContext';
import type { IFrameClock } from '@/session/runtime/clock/IFrameClock';
import { GameStepper } from '@/session/runtime/GameStepper';
import { buildSessionView } from '@/session/runtime/buildSessionView';
import { AnimationFrameClock } from '@/session/runtime/clock/AnimationFrameClock';

// Longest frame the presentation and session timers are allowed to see.
const MAX_FRAME_SECONDS = 0.1;

// Owns the clock of a session played on this machine. Every display frame: read controllers, run the
// session menus and the host, step the game while a match runs, then draw the game and the session screens.
export class SessionLoop<S extends EngineState, E extends AnyEvent> {
  private readonly stepper: GameStepper<S, E>;
  private readonly context: ClientContext;
  private readonly clock: IFrameClock;
  private lastTime = 0;
  private wasRunning = false;

  constructor(private readonly parts: SessionLoopParts<S, E>) {
    this.clock = parts.clock ?? new AnimationFrameClock();
    this.stepper = new GameStepper<S, E>(parts.game.simulation, parts.router);
    this.context = {
      session: parts.host.session,
      client: parts.clientState,
      devices: parts.devices,
      settings: parts.definition.settings,
      send: command => parts.host.apply(command),
      feedback: kind => parts.sounds.play(kind),
      exitToHome: () => parts.exitToHome(),
    };
  }

  start(): void {
    this.lastTime = performance.now();
    this.clock.request(now => this.tick(now));
  }

  stop(): void {
    this.clock.cancel();
    this.parts.game.presentation.stop();
    this.parts.onStop?.();
  }

  private tick(now: number): void {
    const { host, game, devices, client, router } = this.parts;
    const seconds = Math.min(MAX_FRAME_SECONDS, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    devices.poll();
    client.update(this.context, seconds);
    host.update(seconds);
    const state = host.state;
    for (const injector of this.parts.viewInjectors) injector.injectInputIntoState(state);
    const running = host.session.phase === 'inGame' && !host.paused;
    if (running && !this.wasRunning) router.swallowHeldButtons();
    this.wasRunning = running;
    const events = this.stepper.run(state, seconds, running);
    game.presentation.present(state, events, running ? seconds : 0, this.stepper.previousPoses, this.stepper.alpha);
    this.parts.network?.afterFrame(events, seconds);
    const { definition, clientState } = this.parts;
    const view = buildSessionView(definition, game, host.session, clientState, devices, state, this.parts.roomCode ?? null);
    for (const screen of this.parts.screens) screen.render(view, this.parts.screenDraw);
    this.clock.request(next => this.tick(next));
  }
}
