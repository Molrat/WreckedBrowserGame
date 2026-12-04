import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { SessionState } from '@/session/state/SessionState';
import type { SessionCommand } from '@/session/commands/SessionCommand';
import type { SessionRules } from '@/session/commands/SessionRules';
import { applySessionCommand } from '@/session/commands/applySessionCommand';
import { createSessionState } from '@/session/host/createSessionState';
import { updateLobbyCountdown } from '@/session/host/updateLobbyCountdown';
import { expireDisconnectedSeats } from '@/session/host/expireDisconnectedSeats';
import { admitWaitingSeats } from '@/session/host/admitWaitingSeats';
import { resetSeatsForLobby } from '@/session/host/resetSeatsForLobby';
import { GameSeatSync } from '@/session/host/GameSeatSync';
import { LOCAL_HOST_OPTIONS, type SessionHostOptions } from '@/session/host/SessionHostOptions';
import type { AdoptedGame } from '@/session/host/AdoptedGame';

// The session's authority: owns the session state and the game state, applies commands, and moves
// the session between lobby, countdown and match.
export class SessionHost<S extends EngineState, E extends AnyEvent> {
  readonly session: SessionState;
  private readonly rules: SessionRules;
  private readonly seats: GameSeatSync<S, E>;
  private gameState: S;

  constructor(
    private readonly definition: GameDefinition<S, E>,
    private readonly game: GameInstance<S, E>,
    private readonly options: SessionHostOptions = LOCAL_HOST_OPTIONS,
    adopted?: AdoptedGame<S>,
  ) {
    this.session = adopted?.session ?? createSessionState(definition.settings);
    this.rules = {
      maxPlayers: definition.maxPlayers, joinPolicy: definition.joinPolicy,
      settings: definition.settings, colorCount: definition.seatColors.length,
    };
    this.seats = new GameSeatSync(game);
    this.gameState = adopted?.state ?? game.createState(this.session.settings);
    if (adopted && this.session.phase === 'inGame') this.seats.adopt(this.session);
  }

  get state(): S { return this.gameState; }

  // While paused, the simulation does not step. Online games never pause for everyone.
  get paused(): boolean {
    if (!this.options.pauseForEveryone) return false;
    return this.session.pausedBySeatId !== null || this.seats.anyPlayerDisconnected(this.session);
  }

  apply(command: SessionCommand): void {
    applySessionCommand(this.session, command, this.rules);
    if (this.session.phase === 'inGame') this.seats.sync(this.session, this.gameState);
  }

  // Once per frame, in real time.
  update(dt: number): void {
    if (this.session.phase !== 'inGame') {
      if (updateLobbyCountdown(this.session, dt, this.definition.minPlayers)) this.startMatch();
      return;
    }
    expireDisconnectedSeats(this.session, dt);
    const phase = this.game.getPhase(this.gameState);
    admitWaitingSeats(this.session, this.definition.joinPolicy, phase);
    this.seats.sync(this.session, this.gameState);
    const nobodyPlaying = !this.seats.anyPlayer(this.session);
    if (phase === 'finished' || this.session.endMatchRequested || nobodyPlaying) this.returnToLobby();
  }

  private startMatch(): void {
    this.gameState = this.game.createState(this.session.settings);
    this.seats.reset();
    for (const seat of this.session.seats) seat.status = 'active';
    this.session.phase = 'inGame';
    this.seats.sync(this.session, this.gameState);
    this.seats.start(this.gameState);
  }

  private returnToLobby(): void {
    resetSeatsForLobby(this.session);
    this.gameState = this.game.createState(this.session.settings);
    this.seats.reset();
  }
}
