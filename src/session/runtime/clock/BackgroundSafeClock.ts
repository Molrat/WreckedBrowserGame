import type { IFrameClock } from '@/session/runtime/clock/IFrameClock';

// Display frames stall longer than this before the worker takes over.
const STALL_MS = 50;

// Frames from requestAnimationFrame, with a worker's ticks as a watchdog: when the browser stops animation frames
// (hidden tab, minimized or covered window), the ticks keep the loop going at about 20 frames a second.
// An online host uses it: every other player depends on its simulation, so it may not stop in the background.
export class BackgroundSafeClock implements IFrameClock {
  private readonly ticker = new Worker(new URL('./frameTicker.worker.ts', import.meta.url), { type: 'module' });
  private pending: ((now: number) => void) | null = null;
  private frame = 0;
  private lastFire = performance.now();

  constructor() {
    this.ticker.addEventListener('message', () => {
      if (performance.now() - this.lastFire >= STALL_MS) this.fire();
    });
    this.ticker.postMessage('start');
  }

  request(callback: (now: number) => void): void {
    this.pending = callback;
    this.frame = requestAnimationFrame(() => this.fire());
  }

  // A clock serves one loop: cancelling also releases the worker.
  cancel(): void {
    this.pending = null;
    cancelAnimationFrame(this.frame);
    this.ticker.terminate();
  }

  private fire(): void {
    const callback = this.pending;
    if (!callback) return;
    this.pending = null;
    cancelAnimationFrame(this.frame);
    this.lastFire = performance.now();
    callback(this.lastFire);
  }
}
