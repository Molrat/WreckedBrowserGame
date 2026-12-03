import type { Seat } from '@/session/state/Seat';

// True for a seat that has (or keeps, while disconnected) a player in the match.
export function isPlayingSeat(seat: Seat): boolean {
  return seat.status === 'active' || (seat.status === 'disconnected' && seat.statusBeforeDisconnect === 'active');
}
