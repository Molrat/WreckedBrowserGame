import type { ISystem as EngineSystem } from "@/engine/core/ISystem";
import type { GameState } from "@/games/void-racer/state/GameState";
import type { GameEvent } from "@/games/void-racer/events/eventTypes/GameEvent";

export type ISystem = EngineSystem<GameState, GameEvent>;
