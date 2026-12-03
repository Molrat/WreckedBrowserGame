import type { SessionState } from '@/session/state/SessionState';
import type { SessionCommand } from '@/session/commands/SessionCommand';

// A remote client may only act for its own seats. Settings, ending a match and pausing for
// everyone belong to the host, which sends its own commands directly.
export function isCommandAllowed(session: SessionState, clientId: string, command: SessionCommand): boolean {
  switch (command.type) {
    case 'join':
      return command.clientId === clientId;
    case 'setReady':
    case 'leave':
    case 'disconnect':
    case 'reconnect':
      return session.seats.some(s => s.seatId === command.seatId && s.clientId === clientId);
    default:
      return false;
  }
}
