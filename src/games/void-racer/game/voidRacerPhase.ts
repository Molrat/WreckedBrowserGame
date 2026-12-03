import type { GameState } from '@/games/void-racer/state/GameState';
import type { GamePhase } from '@/session/contract/GamePhase';

export function voidRacerPhase(state: GameState): GamePhase {
  if (state.ui.matchFinished) return 'finished';
  if (state.ui.openMenu === 'endOfGame') return 'gameOver';
  if (state.ui.openMenu === 'inbetweenLevels') return 'betweenRounds';
  return 'playing';
}
