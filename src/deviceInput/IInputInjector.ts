import type { EngineState } from "@/engine/core/EngineState";

export interface IInputInjector<S extends EngineState = EngineState> {
    injectInputIntoState(state: S): void;
}
