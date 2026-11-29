import { EventQueue } from '@/engine/core/EventBus';
import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { ISystem } from '@/engine/core/ISystem';
import { IRenderer } from '@/engine/deviceOutput/graphics/IRenderer';
import { IScreenRenderer } from '@/engine/deviceOutput/graphics/IScreenRenderer';
import { IEffectRenderer } from '@/engine/deviceOutput/graphics/effects/IEffectRenderer';
import { ISoundPlayer } from '@/engine/deviceOutput/audio/ISoundPlayer';
import { IInputInjector } from '@/engine/deviceInput/IInputInjector';
import { ICameraRenderAPI } from '@/engine/deviceOutput/graphics/common/ICameraRenderAPI';
import { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import { IContinuousSoundPlayer } from '@/engine/deviceOutput/audio/IContinuousSoundPlayer';

export class GameLoop<S extends EngineState, E extends AnyEvent> {
  private lastTime = 0;

  constructor(
    private cameraDraw: ICameraRenderAPI,
    private screenDraw: IScreenRenderAPI,
    private gameState: S,
    private eventBus: EventQueue<E>,
    private inputInjectors: IInputInjector<S>[],
    private systems: ISystem<S, E>[],
    private renderers: IRenderer<S>[],
    private screenRenderers: IScreenRenderer<S>[],
    private effectRenderers: IEffectRenderer<E>[],
    private soundPlayers: ISoundPlayer<E>[],
    private stateSoundPlayers: IContinuousSoundPlayer<S>[],
  ) {
  }

  start() {
    this.lastTime = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.033, (t - this.lastTime) / 1000);
      this.lastTime = t;
      this.updateGameStateWithInput();
      this.updateGameState(dt);
      this.renderGameState();
      this.manageContinuousSounds();
      this.eventHandling(); // visual effects and sounds
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  stop() {
  }

  private updateGameStateWithInput() {
    for (const injector of this.inputInjectors) {
      injector.injectInputIntoState(this.gameState);
    }
  }

  private updateGameState(dt: number) {
    this.gameState.time.total += dt;
    for (const system of this.systems) {
      system.update(this.gameState, this.eventBus, dt);
    }
  }

  private renderGameState() {
    this.cameraDraw.beginFrame(this.gameState.camera);
    for (const renderer of this.renderers) {
      renderer.render(this.gameState, this.cameraDraw);
    }
    for (const renderer of this.screenRenderers) {
      renderer.render(this.gameState, this.screenDraw);
    }
  }

  private eventHandling() {
    const events = this.eventBus.drain();
    for (const sp of this.soundPlayers) {
      sp.play(events);
    }
    for (const effect of this.effectRenderers) {
      effect.render(events);
    }
  }

  private manageContinuousSounds() {
    for (const sp of this.stateSoundPlayers) {
      sp.play(this.gameState);
    }
  }
}
