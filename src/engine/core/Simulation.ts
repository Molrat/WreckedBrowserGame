import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { ISystem } from '@/engine/core/ISystem';
import { EventQueue } from '@/engine/core/EventBus';
import { withSimulationContext } from '@/engine/core/withSimulationContext';

// Advances the game by one fixed step. Pure: no clock, no devices, no DOM. Whoever owns the clock
// (the session) decides when to call step(), and hands the returned events to the presentation.
export class Simulation<S extends EngineState, E extends AnyEvent> {
  private readonly eventQueue = new EventQueue<E>();

  constructor(private readonly systems: ISystem<S, E>[]) {}

  step(state: S, dt: number): E[] {
    withSimulationContext(state, () => {
      state.time.total += dt;
      for (const system of this.systems) {
        system.update(state, this.eventQueue, dt);
      }
    });
    return this.eventQueue.drain();
  }
}
