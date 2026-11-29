import type { EngineState } from '@/engine/core/EngineState';
import type { UIState } from '@/games/wrecked/state/ui/UIState';
import type { GameSettings } from '@/games/wrecked/state/ui/GameSettings';

export type GameState = EngineState & {
  ui: UIState;
  settings: GameSettings;
};
