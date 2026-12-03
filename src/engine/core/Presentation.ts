import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { PresentationParts } from '@/engine/core/PresentationParts';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import { EventQueue } from '@/engine/core/EventBus';
import { applyInterpolatedPoses } from '@/engine/deviceOutput/graphics/interpolation/applyInterpolatedPoses';

// Shows the state once per display frame: view systems, world and screen renderers, music, then the
// sounds and effects of the events the simulation produced since the last frame.
export class Presentation<S extends EngineState, E extends AnyEvent> {
  private readonly unusedEvents = new EventQueue<E>();

  constructor(private readonly parts: PresentationParts<S, E>) {}

  // previousPoses + alpha: draw entities that far between the previous step and the current one.
  present(state: S, events: E[], frameDt: number, previousPoses: PoseSnapshot, alpha: number): void {
    const restore = applyInterpolatedPoses(state.entities, previousPoses, alpha);
    for (const system of this.parts.viewSystems) system.update(state, this.unusedEvents, frameDt);
    this.parts.cameraDraw.beginFrame(state.camera);
    for (const renderer of this.parts.renderers) renderer.render(state, this.parts.cameraDraw);
    for (const renderer of this.parts.screenRenderers) renderer.render(state, this.parts.screenDraw);
    restore();
    this.unusedEvents.drain();
    for (const player of this.parts.continuousSoundPlayers) player.play(state);
    for (const player of this.parts.soundPlayers) player.play(events);
    for (const effect of this.parts.effectRenderers) effect.render(events);
  }

  // The game is being closed: silence its music and other continuous sounds.
  stop(): void {
    for (const player of this.parts.continuousSoundPlayers) player.stop();
  }
}
