import type { IFrameClock } from '@/session/runtime/clock/IFrameClock';

// Frames from requestAnimationFrame. The browser stops them while the tab is hidden, which pauses a local game.
export class AnimationFrameClock implements IFrameClock {
  private frame = 0;

  request(callback: (now: number) => void): void {
    this.frame = requestAnimationFrame(callback);
  }

  cancel(): void {
    cancelAnimationFrame(this.frame);
  }
}
