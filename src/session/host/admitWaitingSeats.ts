import type { SessionState } from '@/session/state/SessionState';
import type { JoinPolicy } from '@/session/contract/JoinPolicy';
import type { GamePhase } from '@/session/contract/GamePhase';

// Lets spectating seats play when their game's join policy allows it in the current phase.
export function admitWaitingSeats(state: SessionState, policy: JoinPolicy, phase: GamePhase): void {
  const admit = policy === 'immediate' || (policy === 'nextRound' && phase === 'betweenRounds');
  if (!admit) return;
  for (const seat of state.seats) {
    if (seat.status === 'waiting') seat.status = 'active';
  }
}
