import type { SessionState } from '@/session/state/SessionState';

// Marks a seat as having lost its device or connection. The seat is held; see expireDisconnectedSeats.
export function disconnectSeat(state: SessionState, seatId: string): void {
  const seat = state.seats.find(s => s.seatId === seatId);
  if (!seat || seat.status === 'disconnected') return;
  seat.statusBeforeDisconnect = seat.status;
  seat.status = 'disconnected';
  seat.disconnectedSeconds = 0;
}
