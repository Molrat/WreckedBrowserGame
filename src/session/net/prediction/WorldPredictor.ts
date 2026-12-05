import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Simulation } from '@/engine/core/Simulation';
import type { SentInput } from '@/session/net/prediction/SentInput';
import type { SnapshotSeat } from '@/session/net/SnapshotSeat';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';
import { FixedStepAccumulator } from '@/engine/core/FixedStepAccumulator';
import { restoreUnsyncedFields } from '@/session/net/restoreUnsyncedFields';
import { setSeatPads } from '@/session/net/prediction/setSeatPads';
import { loadSnapshotSeats } from '@/session/net/prediction/loadSnapshotSeats';

// At most this many unconfirmed steps are replayed (2 s): beyond that the connection is too slow to predict.
const MAX_HISTORY = 120;
const STEP_SECONDS = new FixedStepAccumulator().stepSeconds;

// Client-side prediction. Runs this client's own copy of the whole game ahead of the host's snapshots: its own
// seats on its own input, every other seat on the input the host last used for it. Every snapshot restarts
// the copy from the host's state and replays the steps whose input the host hadn't used yet.
export class WorldPredictor<S extends EngineState, E extends AnyEvent> {
  private history: SentInput[] = [];
  private predicted: S | null = null;
  private poses: PoseSnapshot = new Map();

  constructor(private readonly simulation: Simulation<S, E>) {}

  // A snapshot arrived: ackSeq is the last input of ours the host had used when it took it.
  rebase(authoritative: S, ackSeq: number, seats: SnapshotSeat[]): void {
    this.history = this.history.filter(step => step.seq > ackSeq);
    this.predicted = structuredClone(authoritative);
    restoreUnsyncedFields(this.predicted);
    loadSnapshotSeats(this.predicted, seats);
    for (const step of this.history) this.step(step);
  }

  // The steps this client took since the last call, each with the input it sent the host for it. Kept even
  // before the first snapshot to start from, so that one replays them too.
  advance(steps: SentInput[]): void {
    for (const step of steps) {
      this.history.push(step);
      this.step(step);
    }
    if (this.history.length > MAX_HISTORY) this.history = this.history.slice(-MAX_HISTORY);
  }

  // Where the predicted entities were before the last step.
  get previousPoses(): PoseSnapshot { return this.poses; }

  // Outside a match there is nothing to predict.
  reset(): void {
    this.predicted = null;
    this.history = [];
  }

  // No acknowledgement yet (a new match, a new host): nothing to start from, but the steps are kept.
  pause(): void {
    this.predicted = null;
  }

  // Every entity of the predicted copy, by id.
  entities(): Map<string, Identifiable> {
    return new Map((this.predicted?.entities ?? []).map(entity => [entity.id, entity]));
  }

  private step(input: SentInput): void {
    if (!this.predicted) return;
    setSeatPads(this.predicted, input.inputs);
    this.poses = capturePoses(this.predicted.entities);
    this.simulation.step(this.predicted, STEP_SECONDS);   // its events are the host's to play
  }
}
