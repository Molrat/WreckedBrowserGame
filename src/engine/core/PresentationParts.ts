import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { ISystem } from '@/engine/core/ISystem';
import type { IRenderer } from '@/engine/deviceOutput/graphics/IRenderer';
import type { IScreenRenderer } from '@/engine/deviceOutput/graphics/IScreenRenderer';
import type { IEffectRenderer } from '@/engine/deviceOutput/graphics/effects/IEffectRenderer';
import type { ISoundPlayer } from '@/engine/deviceOutput/audio/ISoundPlayer';
import type { IContinuousSoundPlayer } from '@/engine/deviceOutput/audio/IContinuousSoundPlayer';
import type { ICameraRenderAPI } from '@/engine/deviceOutput/graphics/common/ICameraRenderAPI';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';

// Everything a game shows and plays. View systems run once per frame and may only change local state
// (the camera); they never change the simulation.
export type PresentationParts<S extends EngineState, E extends AnyEvent> = {
  cameraDraw: ICameraRenderAPI;
  screenDraw: IScreenRenderAPI;
  viewSystems: ISystem<S, E>[];
  renderers: IRenderer<S>[];
  screenRenderers: IScreenRenderer<S>[];
  effectRenderers: IEffectRenderer<E>[];
  soundPlayers: ISoundPlayer<E>[];
  continuousSoundPlayers: IContinuousSoundPlayer<S>[];
};
