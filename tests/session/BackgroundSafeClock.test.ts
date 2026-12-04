import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BackgroundSafeClock } from '@/session/runtime/clock/BackgroundSafeClock';

// A stand-in for the ticker worker: the test sends its ticks by hand.
class FakeWorker {
  static last: FakeWorker;
  listener: () => void = () => {};
  terminated = false;
  constructor() { FakeWorker.last = this; }
  addEventListener(_type: string, listener: () => void): void { this.listener = listener; }
  postMessage(): void {}
  terminate(): void { this.terminated = true; }
  tick(): void { this.listener(); }
}

describe('BackgroundSafeClock', () => {
  let now = 0;
  let frames: (() => void)[] = [];
  beforeEach(() => {
    now = 0;
    frames = [];
    vi.stubGlobal('Worker', FakeWorker);
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => frames.push(callback));
    vi.stubGlobal('cancelAnimationFrame', () => {});
    vi.spyOn(performance, 'now').mockImplementation(() => now);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it('uses animation frames while they arrive, and ignores ticks meanwhile', () => {
    const clock = new BackgroundSafeClock();
    const callback = vi.fn();
    clock.request(callback);
    now = 16;
    frames[0]();
    FakeWorker.last.tick();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('lets a tick run the frame once animation frames have stalled', () => {
    const clock = new BackgroundSafeClock();
    const callback = vi.fn();
    clock.request(callback);
    now = 30;
    FakeWorker.last.tick();
    expect(callback).not.toHaveBeenCalled();
    now = 60;
    FakeWorker.last.tick();
    expect(callback).toHaveBeenCalledWith(60);
    frames[0]();                     // the stalled frame arriving late doesn't run it again
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('releases the worker when cancelled', () => {
    const clock = new BackgroundSafeClock();
    const callback = vi.fn();
    clock.request(callback);
    clock.cancel();
    now = 100;
    FakeWorker.last.tick();
    expect(callback).not.toHaveBeenCalled();
    expect(FakeWorker.last.terminated).toBe(true);
  });
});
