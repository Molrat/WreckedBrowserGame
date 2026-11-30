import type { EngineState } from '@/engine/core/EngineState';
import type { UIState } from '@/games/void-racer/state/ui/UIState';
import type { GameSettings } from '@/games/void-racer/state/ui/GameSettings';

export type GameState = EngineState & {
  ui: UIState;
  settings: GameSettings;
};
