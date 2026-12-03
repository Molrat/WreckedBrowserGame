import type { EngineState } from "@/engine/core/EngineState";

export interface IContinuousSoundPlayer<S extends EngineState = EngineState> {
  play(state: S): void;
  // Silences everything this player started, when the game is closed.
  stop(): void;
}
