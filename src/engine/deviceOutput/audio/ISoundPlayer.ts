import type { AnyEvent, EngineEvent } from "@/engine/core/EngineEvent";

export interface ISoundPlayer<E extends AnyEvent = EngineEvent> {
  play(events: E[]): void;
}
