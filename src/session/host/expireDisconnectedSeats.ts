import type { SessionState } from '@/session/state/SessionState';

export const DISCONNECT_GRACE_SECONDS = 60;

// Counts how long each seat has been disconnected and removes the ones gone longer than the grace period.
export function expireDisconnectedSeats(state: SessionState, dt: number, graceSeconds = DISCONNECT_GRACE_SECONDS): void {
  for (const seat of state.seats) {
    if (seat.status === 'disconnected') seat.disconnectedSeconds += dt;
  }
  state.seats = state.seats.filter(s => s.status !== 'disconnected' || s.disconnectedSeconds < graceSeconds);
}
