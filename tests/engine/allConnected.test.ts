import { describe, it, expect } from 'vitest';
import { allConnected } from '@/engine/utils/allConnected';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { createEngineState } from '../helpers/createEngineState';

function stateWithSeats(seats: Record<string, boolean>) {
  const state = createEngineState();
  state.seatInputs = Object.entries(seats).map(([seatId, connected]) => ({
    seatId, connected, current: createNeutralGamepad(seatId), previous: createNeutralGamepad(seatId),
  }));
  return state;
}

describe('allConnected', () => {
  const players = [{ seatId: 'a', ready: true }, { seatId: 'b', ready: false }];

  it('waits for every connected player', () => {
    expect(allConnected(stateWithSeats({ a: true, b: true }), players, p => p.ready)).toBe(false);
  });

  it('does not wait for a player whose seat lost its connection', () => {
    expect(allConnected(stateWithSeats({ a: true, b: false }), players, p => p.ready)).toBe(true);
  });

  it('is false when nobody connected is left', () => {
    expect(allConnected(stateWithSeats({ a: false, b: false }), players, p => p.ready)).toBe(false);
  });
});
