import type { EngineState } from './EngineState';
import type { AnyEvent } from './EngineEvent';
import type { EventBus } from './EventBus';
import type { ISystem } from './ISystem';

// Wraps a system so it only updates while the condition holds (e.g. "no menu is open").
export function runWhen<S extends EngineState, E extends AnyEvent>(
  condition: (state: S) => boolean,
  system: ISystem<S, E>,
): ISystem<S, E> {
  return {
    update(state: S, eventBus: EventBus<E>, dt: number): void {
      if (condition(state)) system.update(state, eventBus, dt);
    },
  };
}
