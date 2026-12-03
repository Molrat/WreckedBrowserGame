import type { ICameraRenderAPI } from '@/engine/deviceOutput/graphics/common/ICameraRenderAPI';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { IGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/IGamepadProvider';

// What the page gives a local session: where to draw, where controllers come from, how to leave.
export type LocalSessionOptions = {
  cameraDraw: ICameraRenderAPI;
  screenDraw: IScreenRenderAPI;
  gamepads: IGamepadProvider;
  exitToHome(message?: string): void;   // message: why the game ended, if it wasn't the player's choice
};
