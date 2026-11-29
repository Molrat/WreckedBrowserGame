import type { EngineState } from '@/engine/core/EngineState';
import type { UIState } from '@/game/state/ui/UIState';
import type { GameSettings } from '@/game/state/ui/GameSettings';

export type GameState = EngineState & {
  ui: UIState;
  settings: GameSettings;
};
