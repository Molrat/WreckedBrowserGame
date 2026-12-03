import type { GameState } from '@/games/void-racer/state/GameState';
import type { ScoreLine } from '@/session/contract/ScoreLine';
import { isPlayer } from '@/games/void-racer/queries/Player/isPlayer';

export function voidRacerScores(state: GameState): ScoreLine[] {
  return [...state.entities, ...state.deadEntities].filter(isPlayer).map(p => ({
    seatId: p.seatId,
    name: p.name ?? p.seatId,
    color: p.borderColor ?? '#ffffff',
    score: p.score,
  }));
}
