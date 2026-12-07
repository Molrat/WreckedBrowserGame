import { describe, it, expect } from 'vitest';
import { FixedStepAccumulator } from '@/engine/core/FixedStepAccumulator';

describe('FixedStepAccumulator', () => {
  it('runs exactly one step per frame on a 60 Hz display with jitter', () => {
    const clock = new FixedStepAccumulator();
    const frames = [16.5, 16.8, 16.6, 16.9, 16.4, 16.7].map(ms => ms / 1000);
    expect(frames.map(dt => clock.advance(dt))).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it('runs a step about every 2.4 frames on a 144 Hz display', () => {
    const clock = new FixedStepAccumulator();
    let steps = 0;
    for (let i = 0; i < 144; i++) steps += clock.advance(1 / 144);
    expect(steps).toBeGreaterThanOrEqual(59);
    expect(steps).toBeLessThanOrEqual(61);
  });

  it('caps a long pause instead of catching up', () => {
    const clock = new FixedStepAccumulator(1 / 60, 5);
    expect(clock.advance(3)).toBe(5);
    expect(clock.advance(1 / 60)).toBe(1);
  });

  it('reports how far it is towards the next step', () => {
    const clock = new FixedStepAccumulator(0.1, 5, 0);
    clock.advance(0.05);
    expect(clock.alpha).toBeCloseTo(0.5);
  });

  it('reports a step the slack let run early as just before 0, so drawn motion does not stall', () => {
    const clock = new FixedStepAccumulator(0.1, 5, 0.02);
    expect(clock.advance(0.09)).toBe(1);
    expect(clock.alpha).toBeCloseTo(-0.1);
  });
});
