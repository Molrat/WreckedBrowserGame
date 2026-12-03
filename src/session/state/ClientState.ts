import type { DeviceBinding } from '@/session/state/DeviceBinding';
import type { PauseMenuState } from '@/session/state/PauseMenuState';
import type { ClientRole } from '@/session/state/ClientRole';

// What one client keeps for itself: its devices' seats and its menus. Never sent to anyone.
export type ClientState = {
  clientId: string;
  role: ClientRole;
  playerName: string | null;      // online: the nickname new seats are named after
  bindings: DeviceBinding[];
  nextSeatNumber: number;
  lobbyCursor: number;            // the selected game setting in the lobby
  pauseMenu: PauseMenuState | null;
  scoreboardVisible: boolean;
};
