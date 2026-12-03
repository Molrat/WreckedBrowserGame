import type { SessionState } from '@/session/state/SessionState';

// Removes a seat. If its player had paused the game, the game resumes.
export function leaveSeat(state: SessionState, seatId: string): void {
  state.seats = state.seats.filter(s => s.seatId !== seatId);
  if (state.pausedBySeatId === seatId) state.pausedBySeatId = null;
}
