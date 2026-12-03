import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { Simulation } from '@/engine/core/Simulation';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import type { ISeatInputRouter } from '@/session/input/ISeatInputRouter';
import { FixedStepAccumulator } from '@/engine/core/FixedStepAccumulator';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';

// Runs as many fixed simulation steps as real time asks for, routing seat input before each,
// and remembers the poses before the last step for interpolation.
export class GameStepper<S extends EngineState, E extends AnyEvent> {
  private readonly clock = new FixedStepAccumulator();
  private poses: PoseSnapshot = new Map();
  private lastState: S | null = null;

  constructor(private readonly simulation: Simulation<S, E>, private readonly router: ISeatInputRouter<S>) {}

  get previousPoses(): PoseSnapshot { return this.poses; }
  get alpha(): number { return this.clock.alpha; }

  // running = false: the clock stands still (lobby, pause), so nothing is caught up afterwards.
  run(state: S, frameSeconds: number, running: boolean): E[] {
    if (state !== this.lastState) {
      this.poses = new Map();
      this.lastState = state;
    }
    if (!running) return [];
    const events: E[] = [];
    const steps = this.clock.advance(frameSeconds);
    for (let i = 0; i < steps; i++) {
      this.router.route(state);
      this.poses = capturePoses(state.entities);
      events.push(...this.simulation.step(state, this.clock.stepSeconds));
    }
    return events;
  }
}
