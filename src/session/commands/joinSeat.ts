import type { SessionState } from '@/session/state/SessionState';
import type { SessionRules } from '@/session/commands/SessionRules';
import type { SeatStatus } from '@/session/state/SeatStatus';
import { lowestFree } from '@/session/commands/lowestFree';
import type { SeatRequest } from '@/session/commands/SeatRequest';

// Adds a seat with the lowest free player number and colour, named after the player if they gave a
// name. In a running match the join policy decides whether the newcomer plays at once or waits.
export function joinSeat(state: SessionState, join: SeatRequest, rules: SessionRules): void {
  const { seatId, clientId } = join;
  if (state.seats.some(s => s.seatId === seatId)) return;
  if (state.seats.length >= rules.maxPlayers) return;
  const number = lowestFree(state.seats.map(s => s.number), 1);
  const colorIndex = lowestFree(state.seats.map(s => s.colorIndex), 0);
  if (colorIndex >= rules.colorCount) return;
  state.seats.push({
    seatId,
    clientId,
    number,
    name: join.name?.trim().slice(0, 16) || `P${number}`,
    colorIndex,
    status: statusForNewSeat(state, rules),
    statusBeforeDisconnect: null,
    disconnectedSeconds: 0,
  });
}

function statusForNewSeat(state: SessionState, rules: SessionRules): SeatStatus {
  if (state.phase !== 'inGame') return 'lobby';
  return rules.joinPolicy === 'immediate' ? 'active' : 'waiting';
}
