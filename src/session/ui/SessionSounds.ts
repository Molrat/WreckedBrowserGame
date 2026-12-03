import type { SessionFeedback } from '@/session/client/SessionFeedback';

// Short synthesized blips for the session menus, so they need no sound files and sound the same in
// every game. [frequency Hz, duration s] per note.
const NOTES: Record<SessionFeedback, [number, number][]> = {
  join: [[523, 0.08], [784, 0.12]],
  ready: [[659, 0.08], [988, 0.14]],
  unready: [[659, 0.08], [440, 0.12]],
  leave: [[440, 0.08], [262, 0.14]],
  move: [[880, 0.04]],
  select: [[1047, 0.06]],
  pause: [[392, 0.1]],
  resume: [[587, 0.1]],
};

export class SessionSounds {
  private audio: AudioContext | null = null;

  play(kind: SessionFeedback): void {
    this.audio ??= new AudioContext();
    if (this.audio.state === 'suspended') void this.audio.resume().catch(() => undefined);
    let start = this.audio.currentTime;
    for (const [frequency, duration] of NOTES[kind]) {
      this.beep(this.audio, frequency, start, duration);
      start += duration;
    }
  }

  private beep(audio: AudioContext, frequency: number, start: number, duration: number): void {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.06, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }
}
