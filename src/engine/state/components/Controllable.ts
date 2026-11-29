import { GamepadState } from "@/engine/state/input/GamepadState";

export type Controllable ={
  controllerId: string;
  currentGamepad: GamepadState;
  previousGamepad: GamepadState;
}