import type { EventBus as EngineEventBus } from '@/engine/core/EventBus';
import type { GameEvent } from '@/games/hex-guard/events/eventTypes/GameEvent';

export type EventBus = EngineEventBus<GameEvent>;
