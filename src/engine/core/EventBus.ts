import type { AnyEvent, EngineEvent } from '@/engine/core/EngineEvent';

// What systems see: they can only emit.
export interface EventBus<E extends AnyEvent = EngineEvent> {
  emit(event: E): void;
}

// What the game loop owns: collects events during a frame and hands them out afterwards.
export class EventQueue<E extends AnyEvent> implements EventBus<E> {
  private queue: E[] = [];

  emit(event: E): void {
    this.queue.push(event);
  }

  drain(): E[] {
    const events = this.queue;
    this.queue = [];
    return events;
  }
}
