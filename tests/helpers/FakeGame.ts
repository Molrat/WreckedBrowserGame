import type { EngineState } from '@/engine/core/EngineState';
import type { EngineEvent } from '@/engine/core/EngineEvent';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { GamePhase } from '@/session/contract/GamePhase';
import type { JoinPolicy } from '@/session/contract/JoinPolicy';
import { Simulation } from '@/engine/core/Simulation';
import { Presentation } from '@/engine/core/Presentation';
import { createEngineState } from './createEngineState';

// A game that records what the session asks of it, with a phase the test sets.
export class FakeGame implements GameInstance<EngineState, EngineEvent> {
  readonly simulation = new Simulation<EngineState, EngineEvent>([]);
  readonly presentation = {} as Presentation<EngineState, EngineEvent>;
  phase: GamePhase = 'playing';
  players: string[] = [];
  started = 0;

  createState(): EngineState { this.players = []; return createEngineState(); }
  addSeat(_state: EngineState, seat: { seatId: string }): void { this.players.push(seat.seatId); }
  removeSeat(_state: EngineState, seatId: string): void { this.players = this.players.filter(p => p !== seatId); }
  startMatch(): void { this.started += 1; this.phase = 'playing'; }
  getPhase(): GamePhase { return this.phase; }
  getScores() { return []; }
  drawControls(): void {}
}

export function fakeDefinition(game: FakeGame, joinPolicy: JoinPolicy = 'nextRound', maxPlayers = 4): GameDefinition<EngineState, EngineEvent> {
  return {
    id: 'fake', title: 'Fake', minPlayers: 1, maxPlayers, joinPolicy,
    settings: [{ key: 'mode', label: 'Mode', options: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }], defaultIndex: 0 }],
    seatColors: ['#f00', '#0f0', '#00f', '#ff0'],
    create: () => game,
  };
}
