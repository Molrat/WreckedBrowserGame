import { Countdown } from "@/games/void-racer/state/ui/Countdown";
import { RoundWon } from "@/games/void-racer/state/ui/RoundWon";

// 'lobby': no match yet (the session's lobby is on screen). null: racing.
export type MenuType = 'lobby' | 'inbetweenLevels' | 'endOfGame' | null;

export type UIState = {
  openMenu: MenuType;
  wasMenuOpen: boolean;       // a menu was open in the previous step
  menuJustClosed: boolean;    // a menu closed this step: a round starts (set by MenuTransitionSystem)
  currentRound: number;     // 1-5
  maxPoints: number;        // 5
  highestPlatformWithSpawnedWeapon: number;
  highestPlatformWithCarouselDecision: number;
  countdown: Countdown | null;
  roundWon: RoundWon | null;
  removedSeatIds: string[];   // players who left mid-round: not revived for the next round
  matchFinished: boolean;     // everyone saw the final result: the session returns to the lobby
};
