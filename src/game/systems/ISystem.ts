import type { ISystem as EngineSystem } from "@/engine/core/ISystem";
import type { GameState } from "@/game/state/GameState";
import type { GameEvent } from "@/game/events/eventTypes/GameEvent";

export type ISystem = EngineSystem<GameState, GameEvent>;
