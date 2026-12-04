import { describe, it, expect } from 'vitest';
import { SessionHost } from '@/session/host/SessionHost';
import { ONLINE_HOST_OPTIONS } from '@/session/host/SessionHostOptions';
import { restoreUnsyncedFields } from '@/session/net/restoreUnsyncedFields';
import { FakeGame, fakeDefinition } from '../helpers/FakeGame';
import { createEngineState } from '../helpers/createEngineState';

// The previous host's match, as a client copied it: one seat playing, its player in the game state.
function copiedMatch() {
  const game = new FakeGame();
  const original = new SessionHost(fakeDefinition(game), game, ONLINE_HOST_OPTIONS);
  original.apply({ type: 'join', seatId: 'old-1', clientId: 'old' });
  original.apply({ type: 'join', seatId: 'c1-1', clientId: 'c1' });
  for (const seatId of ['old-1', 'c1-1']) original.apply({ type: 'setReady', seatId, ready: true });
  original.update(0);
  original.update(3.1);
  return { session: structuredClone(original.session), state: structuredClone(original.state) };
}

describe('a host that takes over a running match', () => {
  it('keeps the match and its players without adding them again', () => {
    const copy = copiedMatch();
    const game = new FakeGame();
    const host = new SessionHost(fakeDefinition(game), game, ONLINE_HOST_OPTIONS, copy);
    host.update(1 / 60);
    expect(host.session.phase).toBe('inGame');
    expect(host.state).toBe(copy.state);
    expect(game.players).toEqual([]);
    expect(game.started).toBe(0);
  });

  it('holds the previous host\'s seats as disconnected, and removes them when they expire', () => {
    const game = new FakeGame();
    const host = new SessionHost(fakeDefinition(game), game, ONLINE_HOST_OPTIONS, copiedMatch());
    host.apply({ type: 'disconnect', seatId: 'old-1' });
    expect(host.session.seats.find(s => s.seatId === 'old-1')?.status).toBe('disconnected');
    for (let i = 0; i < 120; i++) host.update(1);
    expect(host.session.seats.map(s => s.seatId)).toEqual(['c1-1']);
  });
});

describe('restoreUnsyncedFields', () => {
  it('gives controlled entities that came without input neutral input', () => {
    const state = createEngineState();
    state.entities = [{ id: 'car', seatId: 's1' }, { id: 'rock' }] as typeof state.entities;
    restoreUnsyncedFields(state);
    const [car, rock] = state.entities as Record<string, unknown>[];
    expect(car.currentGamepad).toMatchObject({ cross: false });
    expect(car.previousGamepad).toMatchObject({ cross: false });
    expect(rock.currentGamepad).toBeUndefined();
  });

  it('also restores dead entities, which a game may bring back in the middle of a step', () => {
    const state = createEngineState();
    state.deadEntities = [{ id: 'wreck', seatId: 's1' }] as typeof state.deadEntities;
    restoreUnsyncedFields(state);
    expect((state.deadEntities[0] as Record<string, unknown>).previousGamepad).toMatchObject({ triangle: false });
  });
});
