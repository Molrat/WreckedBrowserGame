import type { AnyEvent, EngineEvent } from "@/engine/core/EngineEvent";

export interface IEffectRenderer<E extends AnyEvent = EngineEvent> {
  render(events: E[]): void;
}
