import { GamepadState } from "@/engine/state/input/GamepadState";

export type InputState = {
    previousGamepads: GamepadState[],
    gamePads: GamepadState[]
};