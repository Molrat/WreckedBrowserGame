import type { GameState } from '@/games/hex-guard/state/GameState';
import type { GamepadState } from '@/engine/state/input/GamepadState';
import type { GameCreateContext } from '@/session/contract/GameCreateContext';
import { HexGuardGame } from '@/games/hex-guard/game/HexGuardGame';
import { withSimulationContext } from '@/engine/core/withSimulationContext';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';
import { isCore } from '@/games/hex-guard/queries/Core/isCore';
import { isEnemy } from '@/games/hex-guard/queries/Enemy/isEnemy';

// The render APIs are never called in these tests: the simulation runs without a presentation.
const noDrawing = {} as GameCreateContext;

export function createGame(): HexGuardGame {
  return new HexGuardGame(noDrawing);
}

// What the session does when a match starts: a fresh state, the seats added, then startMatch.
export function startMatch(game: HexGuardGame, seatIds: string[], difficulty = 'normal'): GameState {
  const state = game.createState({ difficulty });
  seatIds.forEach((seatId, i) => addSeat(game, state, seatId, i));
  withSimulationContext(state, () => game.startMatch(state));
  return state;
}

export function addSeat(game: HexGuardGame, state: GameState, seatId: string, colorIndex: number): void {
  withSimulationContext(state, () => game.addSeat(state, { seatId, name: `P${colorIndex + 1}`, colorIndex }));
}

// Sets this step's input of a seat, as the session's router does before every step.
export function press(state: GameState, seatId: string, change: Partial<GamepadState>): void {
  const current = { ...createNeutralGamepad(seatId), ...change };
  const existing = state.seatInputs.find(s => s.seatId === seatId);
  if (existing) existing.current = current;
  else state.seatInputs.push({ seatId, connected: true, current, previous: createNeutralGamepad(seatId) });
}

export function step(game: HexGuardGame, state: GameState, steps = 1): void {
  for (let i = 0; i < steps; i++) game.simulation.step(state, 1 / 60);
}

export const ships = (state: GameState) => state.entities.filter(isShip);
export const enemies = (state: GameState) => state.entities.filter(isEnemy);
export function core(state: GameState) {
  const found = state.entities.find(isCore);
  if (!found) throw new Error('no core');
  return found;
}
