import type { EngineState } from './EngineState';
import type { AnyEvent, EngineEvent } from './EngineEvent';
import type { EventBus } from './EventBus';

export interface ISystem<S extends EngineState = EngineState, E extends AnyEvent = EngineEvent> {
  update(state: S, eventBus: EventBus<E>, dt: number): void;
}
