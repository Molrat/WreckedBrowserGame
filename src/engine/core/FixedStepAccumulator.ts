// Turns real elapsed time into a whole number of fixed simulation steps.
export class FixedStepAccumulator {
  private accumulated = 0;

  // slackSeconds lets a frame that is a hair short of a full step still count, so a 60 Hz display
  // runs exactly one step per frame instead of alternating 0 and 2.
  constructor(
    readonly stepSeconds: number = 1 / 60,
    private readonly maxStepsPerFrame: number = 5,
    private readonly slackSeconds: number = 0.002,
  ) {}

  // Returns how many steps to run now. A long pause (a hidden tab) is capped, not caught up.
  advance(realSeconds: number): number {
    this.accumulated += Math.min(realSeconds, this.stepSeconds * this.maxStepsPerFrame);
    let steps = 0;
    while (this.accumulated >= this.stepSeconds - this.slackSeconds && steps < this.maxStepsPerFrame) {
      this.accumulated -= this.stepSeconds;
      steps += 1;
    }
    if (steps === this.maxStepsPerFrame) this.accumulated = 0;
    return steps;
  }

  // How far the clock is between the last step and the next one, 0..1.
  get alpha(): number {
    return Math.min(1, Math.max(0, this.accumulated / this.stepSeconds));
  }
}
