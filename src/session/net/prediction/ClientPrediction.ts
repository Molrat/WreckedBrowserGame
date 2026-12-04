import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Simulation } from '@/engine/core/Simulation';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import type { ClientState } from '@/session/state/ClientState';
import type { SessionState } from '@/session/state/SessionState';
import type { SentInput } from '@/session/net/prediction/SentInput';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';
import { OwnEntityPredictor } from '@/session/net/prediction/OwnEntityPredictor';
import { CorrectionSmoother } from '@/session/net/prediction/CorrectionSmoother';
import { showPredictedEntities } from '@/session/net/prediction/showPredictedEntities';

// A remote client's prediction, in the three moments its loop needs: a snapshot arrived, a frame passed,
// and a frame is about to be drawn. Only runs during a match.
export class ClientPrediction<S extends EngineState, E extends AnyEvent> {
  private readonly predictor: OwnEntityPredictor<S, E>;
  private readonly smoother = new CorrectionSmoother();

  constructor(simulation: Simulation<S, E>, private readonly session: SessionState, private readonly client: ClientState) {
    this.predictor = new OwnEntityPredictor(simulation);
  }

  onSnapshot(state: S, inputAcks: Record<string, number>): void {
    const ack = inputAcks[this.client.clientId];
    // No ack yet (a new match, or a new host after a migration): show the host's state until there is one.
    if (this.session.phase !== 'inGame' || ack === undefined) return this.predictor.reset();
    const before = capturePoses([...this.ownShown().values()]);
    this.predictor.rebase(state, ack);
    this.smoother.clear();
    this.smoother.corrected(before, capturePoses([...this.ownShown().values()]));
  }

  onFrame(seconds: number, input: SentInput): void {
    if (this.session.phase === 'inGame') this.predictor.advance(seconds, input);
    else this.predictor.reset();
    this.smoother.decay(seconds);
  }

  show(state: S, poses: PoseSnapshot): { poses: PoseSnapshot; restore: () => void } {
    return showPredictedEntities(state, this.ownShown(), poses);
  }

  private ownPredicted(): Map<string, Identifiable> {
    return this.predictor.entitiesOf(new Set(this.client.bindings.map(b => b.seatId)));
  }

  private ownShown(): Map<string, Identifiable> {
    return this.smoother.apply(this.ownPredicted(), this.predictor.previousPoses, this.predictor.alpha);
  }
}
