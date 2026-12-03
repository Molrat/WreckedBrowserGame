import { describe, it, expect } from 'vitest';
import { SessionHost } from '@/session/host/SessionHost';
import { FakeGame, fakeDefinition } from '../helpers/FakeGame';

function hostWithReadyPlayer(game: FakeGame) {
  const host = new SessionHost(fakeDefinition(game), game);
  host.apply({ type: 'join', seatId: 'p1', clientId: 'local' });
  host.apply({ type: 'setReady', seatId: 'p1', ready: true });
  host.update(0);       // countdown starts
  host.update(3.1);     // countdown ends, match starts
  return host;
}

describe('SessionHost', () => {
  it('starts a match after the lobby countdown with every ready seat', () => {
    const game = new FakeGame();
    const host = hostWithReadyPlayer(game);
    expect(host.session.phase).toBe('inGame');
    expect(game.players).toEqual(['p1']);
    expect(game.started).toBe(1);
  });

  it('lets a late joiner spectate until the next round, then adds them to the game', () => {
    const game = new FakeGame();
    const host = hostWithReadyPlayer(game);
    host.apply({ type: 'join', seatId: 'p2', clientId: 'local' });
    host.update(1 / 60);
    expect(host.session.seats.find(s => s.seatId === 'p2')?.status).toBe('waiting');
    expect(game.players).toEqual(['p1']);
    game.phase = 'betweenRounds';
    host.update(1 / 60);
    expect(game.players).toEqual(['p1', 'p2']);
  });

  it('removes a player who leaves, and returns to the lobby when nobody is left', () => {
    const game = new FakeGame();
    const host = hostWithReadyPlayer(game);
    host.apply({ type: 'leave', seatId: 'p1' });
    expect(game.players).toEqual([]);
    host.update(1 / 60);
    expect(host.session.phase).toBe('lobby');
  });

  it('pauses while a player is disconnected and drops them after the grace period', () => {
    const game = new FakeGame();
    const host = hostWithReadyPlayer(game);
    host.apply({ type: 'join', seatId: 'p2', clientId: 'local' });
    game.phase = 'betweenRounds';
    host.update(1 / 60);
    host.apply({ type: 'disconnect', seatId: 'p2' });
    expect(host.paused).toBe(true);
    host.update(61);
    expect(game.players).toEqual(['p1']);
    expect(host.paused).toBe(false);
  });

  it('goes back to the lobby, everyone not ready, when the game says the match is finished', () => {
    const game = new FakeGame();
    const host = hostWithReadyPlayer(game);
    game.phase = 'finished';
    host.update(1 / 60);
    expect(host.session.phase).toBe('lobby');
    expect(host.session.seats.map(s => s.status)).toEqual(['lobby']);
  });
});
