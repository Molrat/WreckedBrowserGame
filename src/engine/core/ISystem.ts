import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent, EngineEvent } from '@/engine/core/EngineEvent';
import type { EventBus } from '@/engine/core/EventBus';

export interface ISystem<S extends EngineState = EngineState, E extends AnyEvent = EngineEvent> {
  update(state: S, eventBus: EventBus<E>, dt: number): void;
}
