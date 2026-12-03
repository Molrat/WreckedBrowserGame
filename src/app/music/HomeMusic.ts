import menuMusicUrl from '@/games/void-racer/assets/music/menu/Brave Space Explorers.mp3';

const MUSIC_VOLUME = 0.4;
const FADE_IN_MS = 2000;
// Shared with Void Racer so its menu music continues where the menus left off.
const MUSIC_TIME_KEY = 'polygoniac.menuMusicTime';
const GESTURES = ['click', 'keydown', 'touchstart', 'pointerdown'] as const;

// The menu music. Browsers allow sound only after a click or key press, so play() retries on the first one.
export class HomeMusic {
  private readonly music = new Audio(menuMusicUrl);
  private readonly retry = () => this.play();

  constructor() {
    this.music.loop = true;
    this.music.volume = 0;
  }

  play(): void {
    this.music.play().then(() => {
      for (const evt of GESTURES) window.removeEventListener(evt, this.retry);
      this.fadeIn();
    }).catch(() => {
      for (const evt of GESTURES) window.addEventListener(evt, this.retry);
    });
  }

  // Pauses and remembers where, so the game's menu music can pick up from there.
  pause(): void {
    for (const evt of GESTURES) window.removeEventListener(evt, this.retry);
    if (!this.music.paused) sessionStorage.setItem(MUSIC_TIME_KEY, String(this.music.currentTime));
    this.music.pause();
  }

  private fadeIn(): void {
    const start = performance.now();
    const from = this.music.volume;
    const step = (now: number) => {
      // A frame's timestamp can be a little before start, so keep the volume within 0..1.
      this.music.volume = Math.max(0, Math.min(MUSIC_VOLUME, from + ((now - start) / FADE_IN_MS) * MUSIC_VOLUME));
      if (this.music.volume < MUSIC_VOLUME && !this.music.paused) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}
