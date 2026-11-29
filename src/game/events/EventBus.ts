import type { EventBus as EngineEventBus } from "@/engine/core/EventBus";
import type { GameEvent } from "./eventTypes/GameEvent";

export type EventBus = EngineEventBus<GameEvent>;
