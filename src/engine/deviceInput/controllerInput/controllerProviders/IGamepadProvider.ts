import type { GamepadState } from "@/engine/state/input/GamepadState";

export interface IGamepadProvider {
  getGamepads(): GamepadState[];
}
