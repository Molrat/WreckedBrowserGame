import type { ICameraRenderAPI } from '@/engine/deviceOutput/graphics/common/ICameraRenderAPI';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';

// What the session gives a game to build its presentation with.
export type GameCreateContext = {
  cameraDraw: ICameraRenderAPI;
  screenDraw: IScreenRenderAPI;
};
