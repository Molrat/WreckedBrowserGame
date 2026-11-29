import { StartMenuState } from "@/games/wrecked/state/ui/StartMenuState";
import { Countdown } from "@/games/wrecked/state/ui/Countdown";
import { RoundWon } from "@/games/wrecked/state/ui/RoundWon";
import { SettingsMenuState } from "@/games/wrecked/state/ui/SettingsMenuState";

export type MenuType = 'intro' | 'start' | 'settingsMenu' | 'pause' | 'reconnectControllerMenu' | 'inbetweenLevels' | 'endOfGame' | null;

export type UIState = {
  openMenu: MenuType;
  // Stores the menu that was active before switching to reconnectControllerMenu
  previousMenuBeforeDisconnect: 'start' | 'pause' | 'endOfGame' | 'inbetweenLevels' | null;
  startMenu: StartMenuState;
  settingsMenu: SettingsMenuState;
  currentRound: number;     // 1-5
  maxPoints: number;        // 5
  highestPlatformWithSpawnedWeapon: number;
  highestPlatformWithCarouselDecision: number;
  countdown: Countdown | null;
  roundWon: RoundWon | null;
};
