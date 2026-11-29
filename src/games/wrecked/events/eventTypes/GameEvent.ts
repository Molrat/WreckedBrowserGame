import { Vector2 } from "@/engine/math/Vector2";
import type { EngineEvent } from "@/engine/core/EngineEvent";

export type GameEvent =
  | EngineEvent
  | { type: 'StartMenuPlayerJoined'; slot: number; totalSlots: number }
  | { type: 'StartMenuPlayerReady'; slot: number; totalSlots: number; soundOnly?: boolean }
  | { type: 'PlayerDied'; playerId: string; placement: number; position: Vector2; color: string }
  | { type: 'CountdownTick'; step: number }
  | { type: 'EngineRevved'; playerId: string };
