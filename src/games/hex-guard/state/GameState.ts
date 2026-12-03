import type { EngineState } from '@/engine/core/EngineState';
import type { MatchPhase } from '@/games/hex-guard/state/MatchPhase';
import type { WaveState } from '@/games/hex-guard/state/WaveState';
import type { DifficultyTuning } from '@/games/hex-guard/state/DifficultyTuning';

export type GameState = EngineState & {
  phase: MatchPhase;
  waves: WaveState;
  difficulty: DifficultyTuning;
};
