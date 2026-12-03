import type { ISystem as EngineSystem } from '@/engine/core/ISystem';
import type { GameState } from '@/games/hex-guard/state/GameState';
import type { GameEvent } from '@/games/hex-guard/events/eventTypes/GameEvent';

export type ISystem = EngineSystem<GameState, GameEvent>;
