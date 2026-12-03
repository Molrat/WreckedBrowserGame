import type { SessionState } from '@/session/state/SessionState';

// Gives a disconnected seat back the status it had before.
export function reconnectSeat(state: SessionState, seatId: string): void {
  const seat = state.seats.find(s => s.seatId === seatId);
  if (!seat || seat.status !== 'disconnected') return;
  seat.status = seat.statusBeforeDisconnect ?? 'lobby';
  seat.statusBeforeDisconnect = null;
  seat.disconnectedSeconds = 0;
}
