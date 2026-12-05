import { describe, it, expect } from 'vitest';
import type { EngineState } from '@/engine/core/EngineState';
import type { EngineEvent } from '@/engine/core/EngineEvent';
import type { ISystem } from '@/engine/core/ISystem';
import type { SentInput } from '@/session/net/prediction/SentInput';
import { Simulation } from '@/engine/core/Simulation';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { OwnEntityPredictor } from '@/session/net/prediction/OwnEntityPredictor';
import { CorrectionSmoother } from '@/session/net/prediction/CorrectionSmoother';
import { createEngineState } from '../helpers/createEngineState';

type Car = { id: string; seatId: string; x: number };

// Moves each seat's car one metre per step while its cross button is held.
const driveSystem: ISystem<EngineState, EngineEvent> = {
  update(state) {
    for (const car of state.entities as unknown as Car[]) {
      if (state.seatInputs.find(s => s.seatId === car.seatId)?.current.cross) car.x += 1;
    }
  },
};

function hostState(myX: number, otherX: number): EngineState {
  const state = createEngineState();
  state.entities = [{ id: 'mine', seatId: 'me-1', x: myX }, { id: 'theirs', seatId: 'them-1', x: otherX }] as unknown as EngineState['entities'];
  return state;
}

const held = (seq: number): SentInput => ({ seq, inputs: [{ seatId: 'me-1', pad: { ...createNeutralGamepad('p'), cross: true } }] });
const xOf = (predictor: OwnEntityPredictor<EngineState, EngineEvent>) => (predictor.entitiesOf(new Set(['me-1'])).get('mine') as unknown as Car).x;

describe('OwnEntityPredictor', () => {
  it('runs own input ahead of the host from one snapshot', () => {
    const predictor = new OwnEntityPredictor(new Simulation([driveSystem]));
    predictor.rebase(hostState(0, 0), 0);
    predictor.advance(3 / 60, held(1));
    expect(xOf(predictor)).toBe(3);
  });

  it('replays only the input the host had not seen when the next snapshot comes', () => {
    const predictor = new OwnEntityPredictor(new Simulation([driveSystem]));
    predictor.rebase(hostState(0, 0), 0);
    for (let seq = 1; seq <= 5; seq++) predictor.advance(1 / 60, held(seq));
    // The host has applied inputs 1..3 (x = 3) and not yet 4 and 5.
    predictor.rebase(hostState(3, 0), 3);
    expect(xOf(predictor)).toBe(5);
  });

  it('predicts only the entities of the given seats, and never changes the host\'s state', () => {
    const predictor = new OwnEntityPredictor(new Simulation([driveSystem]));
    const host = hostState(0, 0);
    predictor.rebase(host, 0);
    predictor.advance(1 / 60, held(1));
    expect([...predictor.entitiesOf(new Set(['me-1'])).keys()]).toEqual(['mine']);
    expect((host.entities[0] as unknown as Car).x).toBe(0);
  });

  it('includes what is mounted on own entities, and on those parts, but not on others', () => {
    const predictor = new OwnEntityPredictor(new Simulation([driveSystem]));
    const host = hostState(0, 0);
    host.entities.push(...[
      { id: 'my-wheel', mountedOnId: 'mine' },
      { id: 'my-gun', mountedOnId: 'my-wheel' },
      { id: 'their-wheel', mountedOnId: 'theirs' },
      { id: 'loose-gun', mountedOnId: null },
    ] as unknown as EngineState['entities']);
    predictor.rebase(host, 0);
    expect([...predictor.entitiesOf(new Set(['me-1'])).keys()].sort()).toEqual(['mine', 'my-gun', 'my-wheel']);
  });
});

describe('CorrectionSmoother', () => {
  const car = (x: number) => ({ id: 'car', position: { x, y: 0 }, orientation: 0 });

  it('turns a correction into an offset that fades out', () => {
    const smoother = new CorrectionSmoother();
    const shownBefore = new Map([['car', { position: { x: 1, y: 0 }, orientation: 0 }]]);
    const corrected = new Map([['car', car(0)]]);
    smoother.corrected(shownBefore, new Map([['car', car(0)]]));
    const at = () => (smoother.apply(corrected).get('car') as ReturnType<typeof car>).position.x;
    expect(at()).toBeCloseTo(1);
    smoother.decay(0.1);
    expect(at()).toBeCloseTo(Math.exp(-1));
    smoother.decay(1);
    expect(at()).toBeLessThan(0.001);
    expect(corrected.get('car')?.position.x).toBe(0);
  });

  it('shows a big correction at once', () => {
    const smoother = new CorrectionSmoother();
    const corrected = new Map([['car', car(0)]]);
    smoother.corrected(new Map([['car', { position: { x: 50, y: 0 }, orientation: 0 }]]), new Map([['car', car(0)]]));
    expect((smoother.apply(corrected).get('car') as ReturnType<typeof car>).position.x).toBe(0);
  });
});
