import type { GameState } from '@/games/hex-guard/state/GameState';
import type { GameEvent } from '@/games/hex-guard/events/eventTypes/GameEvent';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { GameCreateContext } from '@/session/contract/GameCreateContext';
import type { SettingValues } from '@/session/contract/SettingValues';
import type { SeatInfo } from '@/session/contract/SeatInfo';
import type { GamePhase } from '@/session/contract/GamePhase';
import type { ScoreLine } from '@/session/contract/ScoreLine';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import { Simulation } from '@/engine/core/Simulation';
import { Presentation } from '@/engine/core/Presentation';
import { StateInitializer } from '@/games/hex-guard/state/StateInitializer';
import { difficultyFrom } from '@/games/hex-guard/config/difficulties';
import { createSystems } from '@/games/hex-guard/game/createSystems';
import { createPresentationParts } from '@/games/hex-guard/game/createPresentationParts';
import { addShipSeat } from '@/games/hex-guard/game/seats/addShipSeat';
import { removeShipSeat } from '@/games/hex-guard/game/seats/removeShipSeat';
import { hexGuardPhase } from '@/games/hex-guard/game/hexGuardPhase';
import { hexGuardScores } from '@/games/hex-guard/game/hexGuardScores';
import { startWave } from '@/games/hex-guard/systems/waves/startWave';
import { ControlsListDrawer } from '@/games/hex-guard/deviceOutput/graphics/common/ControlsListDrawer';

// Hex Guard as the session sees it.
export class HexGuardGame implements GameInstance<GameState, GameEvent> {
  readonly simulation = new Simulation<GameState, GameEvent>(createSystems());
  readonly presentation: Presentation<GameState, GameEvent>;

  constructor(context: GameCreateContext) {
    this.presentation = new Presentation(createPresentationParts(context));
  }

  createState(settings: SettingValues): GameState {
    return StateInitializer.createInitialGameState(difficultyFrom(settings.difficulty));
  }

  addSeat(state: GameState, seat: SeatInfo): void { addShipSeat(state, seat); }
  removeSeat(state: GameState, seatId: string): void { removeShipSeat(state, seatId); }

  startMatch(state: GameState): void {
    state.phase = 'playing';
    startWave(state, 1);
  }

  getPhase(state: GameState): GamePhase { return hexGuardPhase(state); }
  getScores(state: GameState): ScoreLine[] { return hexGuardScores(state); }

  drawControls(draw: IScreenRenderAPI, x: number, y: number): void {
    ControlsListDrawer.draw(draw, x, y);
  }
}
