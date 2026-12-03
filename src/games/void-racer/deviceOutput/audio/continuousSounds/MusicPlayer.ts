import { GameState } from "@/games/void-racer/state/GameState";
import { IContinuousSoundPlayer } from "@/engine/deviceOutput/audio/IContinuousSoundPlayer";
import menuMusicUrl from "@/games/void-racer/assets/music/menu/Brave Space Explorers.mp3";
import levelTrack1Url from "@/games/void-racer/assets/music/level/Deus_Ex_Tempus.mp3";
import levelTrack2Url from "@/games/void-racer/assets/music/level/Echoes of Eternity.mp3";
import { GestureRetry } from "@/games/void-racer/deviceOutput/audio/continuousSounds/GestureRetry";
import { shuffled } from "@/games/void-racer/deviceOutput/audio/continuousSounds/shuffled";
import { createMusicAudio } from "@/games/void-racer/deviceOutput/audio/continuousSounds/createMusicAudio";
import levelTrack3Url from "@/games/void-racer/assets/music/level/Viktor Kraus - Well oiled, shiny Oscillators.wav";

const MUSIC_VOLUME = 0.4;
const CROSSFADE_SPEED = 0.02;

export class MusicPlayer implements IContinuousSoundPlayer {
  private menuTrack: HTMLAudioElement;
  private levelTracks: HTMLAudioElement[];
  private currentLevelIndex = -1;
  private activeTrack: HTMLAudioElement | null = null;
  private targetTrack: HTMLAudioElement | null = null;
  private pendingPlay = false;
  private readonly gestures = new GestureRetry(() => this.tryPlayPending());

  constructor() {
    this.menuTrack = createMusicAudio(menuMusicUrl);
    // Continue the menu music where the Polygoniac home page left off.
    const homeTime = Number(sessionStorage.getItem('polygoniac.menuMusicTime'));
    if (homeTime > 0) {
      this.menuTrack.addEventListener('loadedmetadata', () => { this.menuTrack.currentTime = homeTime; }, { once: true });
    }
    this.levelTracks = shuffled([levelTrack1Url, levelTrack2Url, levelTrack3Url].map(u => createMusicAudio(u)));
  }

  play(state: GameState): void {
    const isMenu = state.ui.openMenu === 'lobby' || state.ui.openMenu === 'endOfGame';
    this.targetTrack = isMenu ? this.menuTrack : this.getNextLevelTrack();
    this.crossfade();
  }

  stop(): void {
    for (const track of [this.menuTrack, ...this.levelTracks]) track.pause();
    this.gestures.stop();
  }

  private crossfade(): void {
    // Fade out active if it's not the target
    if (this.activeTrack && this.activeTrack !== this.targetTrack) {
      this.activeTrack.volume = Math.max(0, this.activeTrack.volume - CROSSFADE_SPEED);
      if (this.activeTrack.volume <= 0) {
        this.activeTrack.pause();
        this.activeTrack.currentTime = 0;
        this.activeTrack = null;
      }
    }

    // Fade in target
    if (this.targetTrack) {
      if (this.activeTrack !== this.targetTrack) {
        if (!this.activeTrack) {
          this.targetTrack.volume = 0;
          this.activeTrack = this.targetTrack;
          this.pendingPlay = true;
        }
      }

      // Keep retrying play until browser allows it
      if (this.pendingPlay && this.activeTrack) {
        this.activeTrack.play()
          .then(() => { this.pendingPlay = false; })
          .catch(() => { /* autoplay blocked, retry next frame */ });
      }

      if (this.activeTrack === this.targetTrack && !this.pendingPlay && this.activeTrack.volume < MUSIC_VOLUME) {
        this.activeTrack.volume = Math.min(MUSIC_VOLUME, this.activeTrack.volume + CROSSFADE_SPEED);
      }
    }
  }

  private getNextLevelTrack(): HTMLAudioElement {
    const current = this.levelTracks[this.currentLevelIndex];
    if (current && !current.ended) return current;
    this.currentLevelIndex = (this.currentLevelIndex + 1) % this.levelTracks.length;
    if (this.currentLevelIndex === 0) {
      this.levelTracks = shuffled(this.levelTracks);
    }
    return this.levelTracks[this.currentLevelIndex];
  }

  private tryPlayPending(): void {
    if (!this.pendingPlay || !this.activeTrack) return;
    this.activeTrack.play()
      .then(() => {
        this.pendingPlay = false;
        this.gestures.stop();
      })
      .catch(() => { /* still blocked */ });
  }
}
