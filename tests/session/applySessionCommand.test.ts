import { describe, it, expect } from 'vitest';
import { applySessionCommand } from '@/session/commands/applySessionCommand';
import { createSessionState } from '@/session/host/createSessionState';
import type { SessionRules } from '@/session/commands/SessionRules';

const rules = (overrides: Partial<SessionRules> = {}): SessionRules => ({
  maxPlayers: 2, joinPolicy: 'nextRound', colorCount: 4,
  settings: [{ key: 'mode', label: 'Mode', options: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }], defaultIndex: 0 }],
  ...overrides,
});

describe('applySessionCommand', () => {
  it('gives joiners the lowest free number and colour, up to the player limit', () => {
    const state = createSessionState(rules().settings);
    for (const id of ['a', 'b', 'c']) applySessionCommand(state, { type: 'join', seatId: id, clientId: 'x' }, rules());
    expect(state.seats.map(s => [s.name, s.colorIndex])).toEqual([['P1', 0], ['P2', 1]]);
    applySessionCommand(state, { type: 'leave', seatId: 'a' }, rules());
    applySessionCommand(state, { type: 'join', seatId: 'c', clientId: 'x' }, rules());
    expect(state.seats.find(s => s.seatId === 'c')?.name).toBe('P1');
  });

  it('lets a late joiner wait or play depending on the join policy', () => {
    for (const [policy, expected] of [['nextRound', 'waiting'], ['immediate', 'active']] as const) {
      const state = createSessionState([]);
      state.phase = 'inGame';
      applySessionCommand(state, { type: 'join', seatId: 'a', clientId: 'x' }, rules({ joinPolicy: policy }));
      expect(state.seats[0].status).toBe(expected);
    }
  });

  it('remembers the status before a disconnect and restores it', () => {
    const state = createSessionState([]);
    applySessionCommand(state, { type: 'join', seatId: 'a', clientId: 'x' }, rules());
    applySessionCommand(state, { type: 'setReady', seatId: 'a', ready: true }, rules());
    applySessionCommand(state, { type: 'disconnect', seatId: 'a' }, rules());
    expect(state.seats[0].status).toBe('disconnected');
    applySessionCommand(state, { type: 'reconnect', seatId: 'a' }, rules());
    expect(state.seats[0].status).toBe('ready');
  });

  it('steps a setting through its options, wrapping around', () => {
    const state = createSessionState(rules().settings);
    applySessionCommand(state, { type: 'changeSetting', key: 'mode', step: 1 }, rules());
    expect(state.settings.mode).toBe('b');
    applySessionCommand(state, { type: 'changeSetting', key: 'mode', step: 1 }, rules());
    expect(state.settings.mode).toBe('a');
  });

  it('only lets a playing seat pause, and leaving resumes', () => {
    const state = createSessionState([]);
    state.phase = 'inGame';
    applySessionCommand(state, { type: 'join', seatId: 'a', clientId: 'x' }, rules({ joinPolicy: 'immediate' }));
    applySessionCommand(state, { type: 'pause', seatId: 'a' }, rules());
    expect(state.pausedBySeatId).toBe('a');
    applySessionCommand(state, { type: 'leave', seatId: 'a' }, rules());
    expect(state.pausedBySeatId).toBeNull();
  });
});
