import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { Simulation } from '@/engine/core/Simulation';
import type { Presentation } from '@/engine/core/Presentation';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { SettingValues } from '@/session/contract/SettingValues';
import type { SeatInfo } from '@/session/contract/SeatInfo';
import type { GamePhase } from '@/session/contract/GamePhase';
import type { ScoreLine } from '@/session/contract/ScoreLine';

// A loaded game. It lives as long as the page; each match gets a fresh state from createState.
// The session calls every state-changing hook inside withSimulationContext.
export interface GameInstance<S extends EngineState, E extends AnyEvent> {
  readonly simulation: Simulation<S, E>;
  readonly presentation: Presentation<S, E>;
  // A new match without players. Also presented behind the lobby (e.g. for its music).
  createState(settings: SettingValues): S;
  addSeat(state: S, seat: SeatInfo): void;
  removeSeat(state: S, seatId: string): void;
  startMatch(state: S): void;
  getPhase(state: S): GamePhase;
  getScores(state: S): ScoreLine[];
  // Draws the game's controls, centred on (x, y), for the lobby and the pause menu.
  drawControls(draw: IScreenRenderAPI, x: number, y: number): void;
}
