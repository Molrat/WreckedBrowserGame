import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Simulation } from '@/engine/core/Simulation';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import type { ClientState } from '@/session/state/ClientState';
import type { SessionState } from '@/session/state/SessionState';
import type { SentInput } from '@/session/net/prediction/SentInput';
import type { SnapshotSeat } from '@/session/net/SnapshotSeat';
import type { OtherSeatPrediction } from '@/session/contract/OtherSeatPrediction';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';
import { WorldPredictor } from '@/session/net/prediction/WorldPredictor';
import { CorrectionSmoother } from '@/session/net/prediction/CorrectionSmoother';
import { showPredictedEntities } from '@/session/net/prediction/showPredictedEntities';
import { otherSeatInputs } from '@/session/net/prediction/otherSeatInputs';

// A remote client's prediction, in the three moments its loop needs: a snapshot arrived, a frame passed,
// and a frame is about to be drawn. Only runs during a match.
export class ClientPrediction<S extends EngineState, E extends AnyEvent> {
  private readonly predictor: WorldPredictor<S, E>;
  private readonly smoother = new CorrectionSmoother();
  private alpha = 1;

  constructor(
    simulation: Simulation<S, E>,
    private readonly session: SessionState,
    private readonly client: ClientState,
    private readonly others: OtherSeatPrediction = 'repeatInput',
  ) {
    this.predictor = new WorldPredictor(simulation);
  }

  onSnapshot(state: S, inputAcks: Record<string, number>, seats: SnapshotSeat[]): void {
    if (this.session.phase !== 'inGame') return this.predictor.reset();
    const ack = inputAcks[this.client.clientId];
    // No ack yet (a new match, or a new host after a migration): show the host's state until there is one.
    if (ack === undefined) return this.predictor.pause();
    const before = capturePoses([...this.shown().values()]);
    const own = new Set(this.client.bindings.map(b => b.seatId));
    this.predictor.rebase(state, ack, otherSeatInputs(seats, own, this.others));
    this.smoother.clear();
    this.smoother.corrected(before, capturePoses([...this.shown().values()]));
  }

  // steps: the simulation steps this client took this frame; alpha: how far real time is towards the next.
  onFrame(seconds: number, steps: SentInput[], alpha: number): void {
    if (this.session.phase === 'inGame') this.predictor.advance(steps);
    else this.predictor.reset();
    this.alpha = alpha;
    this.smoother.decay(seconds);
  }

  // Draws the predicted version of every entity the host's state has. Entities only the prediction has
  // (say a shot it guessed) wait until the host confirms them.
  show(state: S, poses: PoseSnapshot): { poses: PoseSnapshot; restore: () => void } {
    return showPredictedEntities(state, this.shown(), poses);
  }

  private shown(): Map<string, Identifiable> {
    return this.smoother.apply(this.predictor.entities(), this.predictor.previousPoses, this.alpha);
  }
}
