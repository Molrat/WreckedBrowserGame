import type { ClientState } from '@/session/state/ClientState';
import type { ClientRole } from '@/session/state/ClientRole';

export function createClientState(clientId: string, role: ClientRole = 'local', playerName: string | null = null): ClientState {
  return { clientId, role, playerName, bindings: [], nextSeatNumber: 1, lobbyCursor: 0, pauseMenu: null, scoreboardVisible: false };
}
