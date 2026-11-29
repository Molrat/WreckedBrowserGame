import type { EngineState } from "@/engine/core/EngineState";

export interface IContinuousSoundPlayer<S extends EngineState = EngineState> {
  play(state: S): void;
}
