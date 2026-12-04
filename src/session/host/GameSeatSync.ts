import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { SessionState } from '@/session/state/SessionState';
import { withSimulationContext } from '@/engine/core/withSimulationContext';
import { isPlayingSeat } from '@/session/host/isPlayingSeat';

// Keeps the game's players in step with the session's seats: adds a player for every playing seat
// and removes the players whose seat has gone.
export class GameSeatSync<S extends EngineState, E extends AnyEvent> {
  private readonly inGame = new Set<string>();

  constructor(private readonly game: GameInstance<S, E>) {}

  sync(session: SessionState, state: S): void {
    for (const seat of session.seats) {
      if (!isPlayingSeat(seat) || this.inGame.has(seat.seatId)) continue;
      const info = { seatId: seat.seatId, name: seat.name, colorIndex: seat.colorIndex };
      withSimulationContext(state, () => this.game.addSeat(state, info));
      this.inGame.add(seat.seatId);
    }
    for (const seatId of [...this.inGame]) {
      if (session.seats.some(s => s.seatId === seatId)) continue;
      withSimulationContext(state, () => this.game.removeSeat(state, seatId));
      this.inGame.delete(seatId);
      state.seatInputs = state.seatInputs.filter(s => s.seatId !== seatId);
    }
  }

  start(state: S): void {
    withSimulationContext(state, () => this.game.startMatch(state));
  }

  // Taking over a match that is already running: its playing seats already have players.
  adopt(session: SessionState): void {
    for (const seat of session.seats) if (isPlayingSeat(seat)) this.inGame.add(seat.seatId);
  }

  reset(): void {
    this.inGame.clear();
  }

  anyPlayer(session: SessionState): boolean {
    return session.seats.some(s => this.inGame.has(s.seatId));
  }

  anyPlayerDisconnected(session: SessionState): boolean {
    return session.seats.some(s => s.status === 'disconnected' && this.inGame.has(s.seatId));
  }
}
