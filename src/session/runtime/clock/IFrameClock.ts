// Calls a loop back once per display frame, like requestAnimationFrame.
export interface IFrameClock {
  request(callback: (now: number) => void): void;
  cancel(): void;
}
