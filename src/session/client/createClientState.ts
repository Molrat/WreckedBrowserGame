import type { ClientState } from '@/session/state/ClientState';

export function createClientState(clientId: string): ClientState {
  return { clientId, bindings: [], nextSeatNumber: 1, lobbyCursor: 0, pauseMenu: null, scoreboardVisible: false };
}
