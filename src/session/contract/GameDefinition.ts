import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { JoinPolicy } from '@/session/contract/JoinPolicy';
import type { OtherSeatPrediction } from '@/session/contract/OtherSeatPrediction';
import type { SettingDefinition } from '@/session/contract/SettingDefinition';
import type { GameCreateContext } from '@/session/contract/GameCreateContext';
import type { GameInstance } from '@/session/contract/GameInstance';

// Everything the session needs to know about a game. Each game exports exactly one.
export interface GameDefinition<S extends EngineState, E extends AnyEvent> {
  readonly id: string;
  readonly title: string;
  readonly minPlayers: number;
  readonly maxPlayers: number;
  readonly joinPolicy: JoinPolicy;
  readonly settings: SettingDefinition[];
  readonly seatColors: string[];      // one colour per seat, at least maxPlayers of them
  readonly otherSeatPrediction?: OtherSeatPrediction;   // default: 'repeatInput'
  create(context: GameCreateContext): GameInstance<S, E>;
}
