import type { SessionState } from '@/session/state/SessionState';

export const LOBBY_COUNTDOWN_SECONDS = 3;

// Starts the countdown once enough seats are all ready, cancels it when that stops being true.
// Returns true when the countdown has run out and the match should start.
export function updateLobbyCountdown(state: SessionState, dt: number, minPlayers: number): boolean {
  const everyoneReady = state.seats.length >= minPlayers && state.seats.every(s => s.status === 'ready');
  if (state.phase === 'lobby' && everyoneReady) {
    state.phase = 'countdown';
    state.countdownSeconds = LOBBY_COUNTDOWN_SECONDS;
  } else if (state.phase === 'countdown' && !everyoneReady) {
    state.phase = 'lobby';
  } else if (state.phase === 'countdown') {
    state.countdownSeconds -= dt;
    return state.countdownSeconds <= 0;
  }
  return false;
}
