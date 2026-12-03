import type { Seat } from '@/session/state/Seat';

// What a seat card in the lobby says under the player's name.
export function seatStatusText(seat: Seat): string {
  switch (seat.status) {
    case 'ready': return 'READY';
    case 'disconnected': return 'Controller lost';
    default: return '△ / Y  ready     ○ / B  leave';
  }
}
