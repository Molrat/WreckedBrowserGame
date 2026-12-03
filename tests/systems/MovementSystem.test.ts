import { describe, it, expect } from 'vitest';
import { MovementSystem } from '@/engine/systems/physics/MovementSystem';
import { EventQueue } from '@/engine/core/EventBus';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Movable } from '@/engine/state/components/Movable';
import { createEngineState } from '../helpers/createEngineState';

function movable(velocityX: number): Identifiable & Movable {
  return {
    id: '1', position: { x: 0, y: 0 }, orientation: 0, velocity: { x: velocityX, y: 0 },
    angularVelocity: 0, mass: 1, momentOfInertia: 1, forces: [], impulses: [],
  };
}

describe('MovementSystem', () => {
  it('moves movable entities by velocity * dt', () => {
    const state = createEngineState();
    const entity = movable(10);
    state.entities.push(entity);
    new MovementSystem().update(state, new EventQueue(), 0.5);
    expect(entity.position.x).toBe(5);
  });

  it('applies forces before integrating and then clears them', () => {
    const state = createEngineState();
    const entity = movable(0);
    entity.forces.push({ force: { x: 2, y: 0 }, localContactPoint: { x: 0, y: 0 } });
    state.entities.push(entity);
    new MovementSystem().update(state, new EventQueue(), 1);
    expect(entity.velocity.x).toBe(2);
    expect(entity.forces).toHaveLength(0);
  });
});
