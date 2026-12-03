import type { SessionState } from '@/session/state/SessionState';
import type { SessionCommand } from '@/session/commands/SessionCommand';
import type { SessionRules } from '@/session/commands/SessionRules';
import { joinSeat } from '@/session/commands/joinSeat';
import { setSeatReady } from '@/session/commands/setSeatReady';
import { leaveSeat } from '@/session/commands/leaveSeat';
import { disconnectSeat } from '@/session/commands/disconnectSeat';
import { reconnectSeat } from '@/session/commands/reconnectSeat';
import { changeSetting } from '@/session/commands/changeSetting';

// The authority's only way to change session state in answer to a client. A command that doesn't
// apply in the current state (a full room, a seat that doesn't exist) changes nothing.
export function applySessionCommand(state: SessionState, command: SessionCommand, rules: SessionRules): void {
  switch (command.type) {
    case 'join': return joinSeat(state, command.seatId, command.clientId, rules);
    case 'setReady': return setSeatReady(state, command.seatId, command.ready);
    case 'leave': return leaveSeat(state, command.seatId);
    case 'changeSetting': return changeSetting(state, command.key, command.step, rules.settings);
    case 'disconnect': return disconnectSeat(state, command.seatId);
    case 'reconnect': return reconnectSeat(state, command.seatId);
    case 'pause':
      if (state.phase === 'inGame' && state.seats.some(s => s.seatId === command.seatId && s.status === 'active')) {
        state.pausedBySeatId = command.seatId;
      }
      return;
    case 'resume':
      state.pausedBySeatId = null;
      return;
    case 'endMatch':
      if (state.phase === 'inGame') state.endMatchRequested = true;
      return;
  }
}
