import type { EngineState } from "@/engine/core/EngineState";
import { ICameraRenderAPI } from "./common/ICameraRenderAPI";

export interface IRenderer<S extends EngineState = EngineState> {
    render(gameState: S, draw: ICameraRenderAPI): void;
}
