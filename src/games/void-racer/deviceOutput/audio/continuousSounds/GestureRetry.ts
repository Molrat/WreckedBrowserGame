const GESTURES = ['click', 'keydown', 'touchstart', 'pointerdown'] as const;

// Browsers allow sound only after a click, key or touch: calls attempt() on each of them until stop().
export class GestureRetry {
  private readonly handler = () => this.attempt();

  constructor(private readonly attempt: () => void) {
    for (const evt of GESTURES) window.addEventListener(evt, this.handler);
  }

  stop(): void {
    for (const evt of GESTURES) window.removeEventListener(evt, this.handler);
  }
}
