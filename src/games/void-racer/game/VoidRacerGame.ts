import type { GameState } from '@/games/void-racer/state/GameState';
import type { GameEvent } from '@/games/void-racer/events/eventTypes/GameEvent';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { GameCreateContext } from '@/session/contract/GameCreateContext';
import type { SettingValues } from '@/session/contract/SettingValues';
import type { SeatInfo } from '@/session/contract/SeatInfo';
import type { GamePhase } from '@/session/contract/GamePhase';
import type { ScoreLine } from '@/session/contract/ScoreLine';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import { Simulation } from '@/engine/core/Simulation';
import { Presentation } from '@/engine/core/Presentation';
import { StateInitializer } from '@/games/void-racer/state/StateInitializer';
import { ControllerDiagramDrawer } from '@/games/void-racer/deviceOutput/graphics/common/controllerDiagram/ControllerDiagramDrawer';
import { createSystems } from '@/games/void-racer/game/createSystems';
import { createPresentationParts } from '@/games/void-racer/game/createPresentationParts';
import { addPlayerSeat } from '@/games/void-racer/game/seats/addPlayerSeat';
import { removePlayerSeat } from '@/games/void-racer/game/seats/removePlayerSeat';
import { voidRacerPhase } from '@/games/void-racer/game/voidRacerPhase';
import { voidRacerScores } from '@/games/void-racer/game/voidRacerScores';

// Void Racer as the session sees it.
export class VoidRacerGame implements GameInstance<GameState, GameEvent> {
  readonly simulation = new Simulation<GameState, GameEvent>(createSystems());
  readonly presentation: Presentation<GameState, GameEvent>;

  constructor(context: GameCreateContext) {
    this.presentation = new Presentation(createPresentationParts(context));
  }

  createState(settings: SettingValues): GameState {
    return StateInitializer.createInitialGameState(settings.carouselEnabled === true);
  }

  addSeat(state: GameState, seat: SeatInfo): void { addPlayerSeat(state, seat); }
  removeSeat(state: GameState, seatId: string): void { removePlayerSeat(state, seatId); }
  startMatch(state: GameState): void { state.ui.openMenu = null; }
  getPhase(state: GameState): GamePhase { return voidRacerPhase(state); }
  getScores(state: GameState): ScoreLine[] { return voidRacerScores(state); }

  drawControls(draw: IScreenRenderAPI, x: number, y: number): void {
    ControllerDiagramDrawer.draw(draw, x, y);
  }
}
