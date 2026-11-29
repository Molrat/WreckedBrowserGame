import type { ISystem as EngineSystem } from "@/engine/core/ISystem";
import type { GameState } from "@/games/wrecked/state/GameState";
import type { GameEvent } from "@/games/wrecked/events/eventTypes/GameEvent";

export type ISystem = EngineSystem<GameState, GameEvent>;
