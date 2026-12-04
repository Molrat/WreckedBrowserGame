import { describe, it, expect } from 'vitest';
import { packPad, unpackPad } from '@/session/net/padPacking';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';

describe('pad packing', () => {
  it('round-trips a controller', () => {
    const pad = { ...createNeutralGamepad('s1'), cross: true, home: true, r2: true, leftStick: { x: 0.25, y: -1 }, rightTrigger: 0.5 };
    expect(unpackPad('s1', packPad(pad))).toEqual(pad);
  });

  it('is short', () => {
    expect(JSON.stringify(packPad(createNeutralGamepad('s1'))).length).toBeLessThan(20);
  });

  it('refuses anything else, and clamps out-of-range values', () => {
    expect(unpackPad('s1', { cross: true })).toBeNull();
    expect(unpackPad('s1', [0, 0, 0])).toBeNull();
    expect(unpackPad('s1', [0, 'x', 0, 0, 0, 0, 0])).toBeNull();
    expect(unpackPad('s1', [0, 5, -5, 0, 0, -1, 9])).toMatchObject({ leftStick: { x: 1, y: -1 }, leftTrigger: 0, rightTrigger: 1 });
  });
});
