import type { DeviceBinding } from '@/session/state/DeviceBinding';
import type { PauseMenuState } from '@/session/state/PauseMenuState';

// What one client keeps for itself: its devices' seats and its menus. Never sent to anyone.
export type ClientState = {
  clientId: string;
  bindings: DeviceBinding[];
  nextSeatNumber: number;
  lobbyCursor: number;            // the selected game setting in the lobby
  pauseMenu: PauseMenuState | null;
  scoreboardVisible: boolean;
};
