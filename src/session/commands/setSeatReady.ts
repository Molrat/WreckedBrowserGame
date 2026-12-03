import type { SessionState } from '@/session/state/SessionState';

// Readies or un-readies a seat. Only before a match starts.
export function setSeatReady(state: SessionState, seatId: string, ready: boolean): void {
  if (state.phase === 'inGame') return;
  const seat = state.seats.find(s => s.seatId === seatId);
  if (!seat || (seat.status !== 'lobby' && seat.status !== 'ready')) return;
  seat.status = ready ? 'ready' : 'lobby';
}
