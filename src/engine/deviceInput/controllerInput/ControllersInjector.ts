import type { EngineState } from '@/engine/core/EngineState';
import { IInputInjector } from '@/engine/deviceInput/IInputInjector';
import type { IGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/IGamepadProvider';

export class ControllersInjector implements IInputInjector{
  constructor(private gamepads: IGamepadProvider) {}

  injectInputIntoState(state: EngineState): void {
      const controllers = this.gamepads.getGamepads();
      state.input.gamePads = controllers;
  }
}
