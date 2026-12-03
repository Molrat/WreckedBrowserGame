import { describe, it, expect } from 'vitest';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';
import { applyInterpolatedPoses } from '@/engine/deviceOutput/graphics/interpolation/applyInterpolatedPoses';

const entity = () => ({ id: 'a', position: { x: 0, y: 0 }, orientation: 0 });

describe('applyInterpolatedPoses', () => {
  it('draws an entity part of the way between its last two steps, then restores it', () => {
    const e = entity();
    const before = capturePoses([e]);
    e.position.x = 2;
    e.orientation = 1;
    const restore = applyInterpolatedPoses([e], before, 0.25);
    expect(e.position.x).toBeCloseTo(0.5);
    expect(e.orientation).toBeCloseTo(0.25);
    restore();
    expect(e.position.x).toBe(2);
    expect(e.orientation).toBe(1);
  });

  it('does not interpolate a teleport', () => {
    const e = entity();
    const before = capturePoses([e]);
    e.position.x = 500;
    applyInterpolatedPoses([e], before, 0.5);
    expect(e.position.x).toBe(500);
  });

  it('turns the short way round', () => {
    const e = { id: 'a', position: { x: 0, y: 0 }, orientation: 3 };
    const before = capturePoses([e]);
    e.orientation = -3;
    applyInterpolatedPoses([e], before, 0.5);
    expect(Math.abs(e.orientation)).toBeGreaterThan(3);
  });
});
