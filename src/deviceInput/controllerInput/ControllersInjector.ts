import type { EngineState } from '@/engine/core/EngineState';
import { IInputInjector } from '@/deviceInput/IInputInjector';
import type { IGamepadProvider } from '@/deviceInput/controllerInput/controllerProviders/IGamepadProvider';

export class ControllersInjector implements IInputInjector{
  constructor(private gamepads: IGamepadProvider) {}

  injectInputIntoState(state: EngineState): void {
      const controllers = this.gamepads.getGamepads();
      state.input.gamePads = controllers;
  }
}
