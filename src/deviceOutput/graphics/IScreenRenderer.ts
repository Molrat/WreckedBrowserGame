import type { EngineState } from "@/engine/core/EngineState";
import { IScreenRenderAPI } from "./common/IScreenRenderAPI";

export interface IScreenRenderer<S extends EngineState = EngineState> {
    render(gameState: S, draw: IScreenRenderAPI): void;
}
