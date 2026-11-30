import type { EventBus as EngineEventBus } from "@/engine/core/EventBus";
import type { GameEvent } from "@/games/void-racer/events/eventTypes/GameEvent";

export type EventBus = EngineEventBus<GameEvent>;
