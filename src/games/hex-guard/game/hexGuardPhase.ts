import type { GameState } from '@/games/hex-guard/state/GameState';
import type { GamePhase } from '@/session/contract/GamePhase';

// 'waiting' only exists before startMatch, which the session calls right after adding the first seats.
export function hexGuardPhase(state: GameState): GamePhase {
  if (state.phase === 'finished') return 'finished';
  if (state.phase === 'gameOver') return 'gameOver';
  return 'playing';
}
