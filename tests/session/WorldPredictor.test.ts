import { describe, it, expect } from 'vitest';
import type { EngineState } from '@/engine/core/EngineState';
import type { EngineEvent } from '@/engine/core/EngineEvent';
import type { ISystem } from '@/engine/core/ISystem';
import type { SentInput } from '@/session/net/prediction/SentInput';
import type { SnapshotSeat } from '@/session/net/SnapshotSeat';
import { Simulation } from '@/engine/core/Simulation';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { packPad, unpackPad } from '@/session/net/padPacking';
import { otherSeatInputs } from '@/session/net/prediction/otherSeatInputs';
import { WorldPredictor } from '@/session/net/prediction/WorldPredictor';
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

const crossPad = (seatId: string) => ({ ...createNeutralGamepad(seatId), cross: true });
const held = (seq: number): SentInput => ({ seq, inputs: [{ seatId: 'me-1', pad: crossPad('me-1') }] });
const seat = (seatId: string, cross: boolean): SnapshotSeat =>
  ({ seatId, pad: packPad(cross ? crossPad(seatId) : createNeutralGamepad(seatId)), connected: true });
const xOf = (predictor: WorldPredictor<EngineState, EngineEvent>, id: string) => (predictor.entities().get(id) as unknown as Car).x;

describe('WorldPredictor', () => {
  it('runs own input ahead of the host, one step per sent input', () => {
    const predictor = new WorldPredictor(new Simulation([driveSystem]));
    predictor.rebase(hostState(0, 0), 0, []);
    predictor.advance([held(1), held(2), held(3)]);
    expect(xOf(predictor, 'mine')).toBe(3);
  });

  it('replays only the input the host had not used when the next snapshot comes', () => {
    const predictor = new WorldPredictor(new Simulation([driveSystem]));
    predictor.rebase(hostState(0, 0), 0, []);
    predictor.advance([1, 2, 3, 4, 5].map(held));
    // The host has used inputs 1..3 (x = 3) and not yet 4 and 5.
    predictor.rebase(hostState(3, 0), 3, []);
    expect(xOf(predictor, 'mine')).toBe(5);
  });

  it('replays steps taken before the first snapshot it could start from', () => {
    const predictor = new WorldPredictor(new Simulation([driveSystem]));
    predictor.advance([1, 2, 3].map(held));
    predictor.rebase(hostState(1, 0), 1, []);
    expect(xOf(predictor, 'mine')).toBe(3);
  });

  it('keeps other players on the input the host last used for them', () => {
    const predictor = new WorldPredictor(new Simulation([driveSystem]));
    predictor.rebase(hostState(0, 10), 0, [seat('me-1', false), seat('them-1', true)]);
    predictor.advance([1, 2].map(held));
    expect(xOf(predictor, 'theirs')).toBe(12);
    predictor.rebase(hostState(2, 12), 2, [seat('me-1', true), seat('them-1', false)]);
    predictor.advance([held(3)]);
    expect(xOf(predictor, 'theirs')).toBe(12);
  });

  it('never changes the host\'s state', () => {
    const predictor = new WorldPredictor(new Simulation([driveSystem]));
    const host = hostState(0, 0);
    predictor.rebase(host, 0, [seat('them-1', true)]);
    predictor.advance([held(1)]);
    expect((host.entities as unknown as Car[]).map(c => c.x)).toEqual([0, 0]);
  });
});

describe('otherSeatInputs', () => {
  const seats = [seat('me-1', true), seat('them-1', true)];
  const crossOf = (list: SnapshotSeat[], seatId: string) => unpackPad(seatId, list.find(s => s.seatId === seatId)!.pad)!.cross;

  it('keeps every seat\'s input when the game repeats input', () => {
    expect(otherSeatInputs(seats, new Set(['me-1']), 'repeatInput')).toBe(seats);
  });

  it('lets go of other players\' controls when the game asks for neutral input, but keeps its own seats', () => {
    const result = otherSeatInputs(seats, new Set(['me-1']), 'neutralInput');
    expect(crossOf(result, 'me-1')).toBe(true);
    expect(crossOf(result, 'them-1')).toBe(false);
    expect(result.find(s => s.seatId === 'them-1')?.connected).toBe(true);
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
