import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { Simulation } from '@/engine/core/Simulation';
import type { Presentation } from '@/engine/core/Presentation';
import type { IInputInjector } from '@/engine/deviceInput/IInputInjector';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import type { ISeatInputRouter } from '@/session/input/ISeatInputRouter';
import { FixedStepAccumulator } from '@/engine/core/FixedStepAccumulator';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';

// Longest frame time the view systems (camera smoothing) are allowed to see.
const MAX_FRAME_SECONDS = 0.1;

// Owns the clock for a game simulated on this machine: on every display frame it runs as many fixed
// steps as real time asks for (reading devices and routing seat input before each), then presents once.
export class FrameLoop<S extends EngineState, E extends AnyEvent> {
  private readonly clock = new FixedStepAccumulator();
  private previousPoses: PoseSnapshot = new Map();
  private lastTime = 0;

  constructor(
    private readonly state: S,
    private readonly injectors: IInputInjector<S>[],
    private readonly router: ISeatInputRouter<S>,
    private readonly simulation: Simulation<S, E>,
    private readonly presentation: Presentation<S, E>,
  ) {}

  start(): void {
    this.lastTime = performance.now();
    requestAnimationFrame(now => this.tick(now));
  }

  private tick(now: number): void {
    const frameSeconds = Math.max(0, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const events: E[] = [];
    const steps = this.clock.advance(frameSeconds);
    for (let i = 0; i < steps; i++) {
      for (const injector of this.injectors) injector.injectInputIntoState(this.state);
      this.router.route(this.state);
      this.previousPoses = capturePoses(this.state.entities);
      events.push(...this.simulation.step(this.state, this.clock.stepSeconds));
    }
    const viewSeconds = Math.min(frameSeconds, MAX_FRAME_SECONDS);
    this.presentation.present(this.state, events, viewSeconds, this.previousPoses, this.clock.alpha);
    requestAnimationFrame(next => this.tick(next));
  }
}
