import type { SessionState } from '@/session/state/SessionState';

// After a match everyone is back in the lobby, not ready. Disconnected seats stay disconnected.
export function resetSeatsForLobby(state: SessionState): void {
  state.phase = 'lobby';
  state.pausedBySeatId = null;
  state.endMatchRequested = false;
  for (const seat of state.seats) {
    if (seat.status === 'disconnected') seat.statusBeforeDisconnect = 'lobby';
    else seat.status = 'lobby';
  }
}
