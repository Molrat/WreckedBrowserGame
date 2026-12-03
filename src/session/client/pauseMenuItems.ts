import type { PauseMenuItem } from '@/session/client/PauseMenuItem';
import type { ClientRole } from '@/session/state/ClientRole';

// Only the host can send everyone back to the lobby.
export function pauseMenuItems(role: ClientRole): readonly PauseMenuItem[] {
  return role === 'client'
    ? ['Resume', 'Controls', 'Leave game', 'Exit to home']
    : ['Resume', 'Controls', 'Leave game', 'Back to lobby', 'Exit to home'];
}
