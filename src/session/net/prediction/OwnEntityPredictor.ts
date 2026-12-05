import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Simulation } from '@/engine/core/Simulation';
import type { SentInput } from '@/session/net/prediction/SentInput';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';
import { FixedStepAccumulator } from '@/engine/core/FixedStepAccumulator';
import { restoreUnsyncedFields } from '@/session/net/restoreUnsyncedFields';
import { setSeatPads } from '@/session/net/prediction/setSeatPads';
import { isMountable } from '@/engine/queries/Mountable/isMountable';

// At most this many unconfirmed steps are replayed (2 s): beyond that the connection is too slow to predict.
const MAX_HISTORY = 120;

// Client-side prediction. Runs this client's own copy of the game ahead of the host's snapshots with its own
// input, so its own entities answer the controller at once instead of a round trip later. Every snapshot
// restarts the copy from the host's state and replays the input the host hadn't seen yet.
export class OwnEntityPredictor<S extends EngineState, E extends AnyEvent> {
  private readonly clock = new FixedStepAccumulator();
  private history: SentInput[] = [];
  private predicted: S | null = null;
  private poses: PoseSnapshot = new Map();

  constructor(private readonly simulation: Simulation<S, E>) {}

  // A snapshot arrived: ackSeq is the last input of ours the host had when it took it.
  rebase(authoritative: S, ackSeq: number): void {
    this.history = this.history.filter(step => step.seq > ackSeq);
    this.predicted = structuredClone(authoritative);
    restoreUnsyncedFields(this.predicted);
    for (const step of this.history) this.step(step);
  }

  // Once per frame while a match runs: steps the copy as far as real time asks, with this frame's input.
  advance(seconds: number, input: SentInput): void {
    if (!this.predicted) return;
    const steps = this.clock.advance(seconds);
    for (let i = 0; i < steps; i++) {
      this.history.push(input);
      this.step(input);
    }
    if (this.history.length > MAX_HISTORY) this.history = this.history.slice(-MAX_HISTORY);
  }

  // Where the predicted entities were before the last step, and how far real time is towards the next one.
  get previousPoses(): PoseSnapshot { return this.poses; }
  get alpha(): number { return this.clock.alpha; }

  // Outside a match there is nothing to predict.
  reset(): void {
    this.predicted = null;
    this.history = [];
  }

  // The predicted versions of the entities these seats control, and of everything mounted on them (a car's
  // wheels and weapons), so the parts move with the predicted body instead of trailing at the host's pose.
  entitiesOf(seatIds: ReadonlySet<string>): Map<string, Identifiable> {
    const entities = this.predicted?.entities ?? [];
    const own = new Map<string, Identifiable>();
    for (const entity of entities) {
      const seatId = (entity as { seatId?: unknown }).seatId;
      if (typeof seatId === 'string' && seatIds.has(seatId)) own.set(entity.id, entity);
    }
    let added = own.size > 0;
    while (added) {   // parts can be mounted on parts
      added = false;
      for (const entity of entities) {
        if (own.has(entity.id) || !isMountable(entity) || entity.mountedOnId === null || !own.has(entity.mountedOnId)) continue;
        own.set(entity.id, entity);
        added = true;
      }
    }
    return own;
  }

  private step(input: SentInput): void {
    if (!this.predicted) return;
    setSeatPads(this.predicted, input.inputs);
    this.poses = capturePoses(this.predicted.entities);
    this.simulation.step(this.predicted, this.clock.stepSeconds);   // its events are the host's to play
  }
}
