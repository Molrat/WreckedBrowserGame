import { describe, it, expect } from 'vitest';
import { IdentitySeatRouter } from '@/session/input/IdentitySeatRouter';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { createEngineState } from '../helpers/createEngineState';

describe('IdentitySeatRouter', () => {
  it('gives every gamepad its own seat, without a phantom press on the first step', () => {
    const state = createEngineState();
    const pad = { ...createNeutralGamepad('0'), cross: true };
    state.input.gamePads = [pad];
    new IdentitySeatRouter().route(state);
    expect(state.seatInputs).toHaveLength(1);
    expect(state.seatInputs[0].seatId).toBe('0');
    expect(state.seatInputs[0].previous.cross).toBe(true);
  });

  it('keeps a seat whose gamepad is gone, marked disconnected, and reconnects it', () => {
    const state = createEngineState();
    const router = new IdentitySeatRouter();
    state.input.gamePads = [createNeutralGamepad('0')];
    router.route(state);
    state.input.gamePads = [];
    router.route(state);
    expect(state.seatInputs[0].connected).toBe(false);
    state.input.gamePads = [createNeutralGamepad('0')];
    router.route(state);
    expect(state.seatInputs[0].connected).toBe(true);
  });
});
