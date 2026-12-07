import { describe, it, expect } from 'vitest';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { RemoteInputStore } from '@/session/input/RemoteInputStore';

// An input whose left stick x carries its number, so tests can see which one is in use.
const input = (n: number) => [{ seatId: 's1', pad: { ...createNeutralGamepad('s1'), leftStick: { x: n / 100, y: 0 } } }];
const inUse = (store: RemoteInputStore) => Math.round((store.get('s1')?.leftStick.x ?? NaN) * 100);

describe('RemoteInputStore', () => {
  it('uses one input per step, in order, even when several arrive at once', () => {
    const store = new RemoteInputStore();
    store.push('c1', 1, input(1));
    store.push('c1', 2, input(2));
    store.push('c1', 3, input(3));
    store.nextStep();
    expect([inUse(store), store.inputAcks.c1]).toEqual([1, 1]);
    store.nextStep();
    expect([inUse(store), store.inputAcks.c1]).toEqual([2, 2]);
  });

  it('keeps using the last input while nothing new has come', () => {
    const store = new RemoteInputStore();
    store.push('c1', 1, input(1));
    store.nextStep();
    store.nextStep();
    expect([inUse(store), store.inputAcks.c1]).toEqual([1, 1]);
  });

  it('skips inputs to catch up when too many are waiting', () => {
    const store = new RemoteInputStore();
    for (let seq = 1; seq <= 7; seq++) store.push('c1', seq, input(seq));
    store.nextStep();   // 7 waiting: skips 1, uses 2
    store.nextStep();   // 5 waiting: skips 3, uses 4
    store.nextStep();   // 3 waiting: uses 5
    expect(store.inputAcks.c1).toBe(5);
  });

  it('starts a match from the newest input, and ignores repeats or old ones', () => {
    const store = new RemoteInputStore();
    store.push('c1', 1, input(1));
    store.push('c1', 2, input(2));
    store.push('c1', 2, input(9));
    store.push('c1', 1, input(9));
    store.skipQueued();
    expect([inUse(store), store.inputAcks.c1]).toEqual([2, 2]);
    store.nextStep();
    expect(inUse(store)).toBe(2);
  });

  it('forgets a client that left', () => {
    const store = new RemoteInputStore();
    store.push('c1', 1, input(1));
    store.nextStep();
    store.forget('c1');
    expect(store.inputAcks.c1).toBeUndefined();
  });
});
