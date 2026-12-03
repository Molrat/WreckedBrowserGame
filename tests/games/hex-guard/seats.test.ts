import { describe, it, expect } from 'vitest';
import { hexGuardDefinition } from '@/games/hex-guard/hexGuardDefinition';
import { createGame, startMatch, addSeat, ships, core } from './hexGuardTestKit';

describe('Hex Guard seats', () => {
  it('createState has only the core and no match running', () => {
    const game = createGame();
    const state = game.createState({ difficulty: 'normal' });
    expect(state.entities).toHaveLength(1);
    expect(core(state).health).toBe(core(state).maxHealth);
    expect(state.waves.wave).toBe(0);
  });

  it('addSeat gives the seat a ship in its colour, near the core, with no kills', () => {
    const game = createGame();
    const state = startMatch(game, ['a', 'b']);
    const ship = ships(state).find(s => s.seatId === 'b')!;
    expect(ship.name).toBe('P2');
    expect(ship.borderColor).toBe(hexGuardDefinition.seatColors[1]);
    expect(ship.kills).toBe(0);
    expect(Math.hypot(ship.position.x, ship.position.y)).toBeLessThan(10);
  });

  it('a late joiner gets a ship at once; removeSeat takes it away', () => {
    const game = createGame();
    const state = startMatch(game, ['a']);
    addSeat(game, state, 'late', 1);
    expect(ships(state).map(s => s.seatId)).toEqual(['a', 'late']);
    game.removeSeat(state, 'a');
    expect(ships(state).map(s => s.seatId)).toEqual(['late']);
  });

  it('getScores lists each ship with its kills', () => {
    const game = createGame();
    const state = startMatch(game, ['a', 'b']);
    ships(state)[0].kills = 5;
    expect(game.getScores(state)).toEqual([
      { seatId: 'a', name: 'P1', color: hexGuardDefinition.seatColors[0], score: 5 },
      { seatId: 'b', name: 'P2', color: hexGuardDefinition.seatColors[1], score: 0 },
    ]);
  });

  it('has enough seat colours and an immediate join policy', () => {
    expect(hexGuardDefinition.seatColors.length).toBeGreaterThanOrEqual(hexGuardDefinition.maxPlayers);
    expect(hexGuardDefinition.joinPolicy).toBe('immediate');
  });
});
