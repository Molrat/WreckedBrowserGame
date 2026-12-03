import { describe, it, expect } from 'vitest';
import { Simulation } from '@/engine/core/Simulation';
import type { EngineState } from '@/engine/core/EngineState';
import type { EngineEvent } from '@/engine/core/EngineEvent';
import type { ISystem } from '@/engine/core/ISystem';
import { nextId } from '@/engine/utils/id';
import { random } from '@/engine/utils/random';
import { createEngineState } from '../helpers/createEngineState';

const spawner: ISystem<EngineState, EngineEvent> = {
  update(state) {
    state.entities.push({ id: nextId(), name: String(random()) });
  },
};

describe('Simulation', () => {
  it('advances time by the step', () => {
    const state = createEngineState();
    new Simulation<EngineState, EngineEvent>([]).step(state, 1 / 60);
    expect(state.time.total).toBeCloseTo(1 / 60);
  });

  it('takes ids and random numbers from the state, so a copy of the state continues the same way', () => {
    const simulation = new Simulation<EngineState, EngineEvent>([spawner]);
    const state = createEngineState(7);
    simulation.step(state, 1 / 60);
    const copy = structuredClone(state);
    simulation.step(state, 1 / 60);
    simulation.step(createEngineState(99), 1 / 60); // another game in between must not interfere
    simulation.step(copy, 1 / 60);
    expect(copy.entities).toEqual(state.entities);
    expect(state.entities.map(e => e.id)).toEqual(['1', '2']);
  });
});
