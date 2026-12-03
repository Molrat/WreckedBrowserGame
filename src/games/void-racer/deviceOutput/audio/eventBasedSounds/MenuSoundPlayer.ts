import { ISoundPlayer } from "@/engine/deviceOutput/audio/ISoundPlayer";
import { GameEvent } from "@/games/void-racer/events/eventTypes/GameEvent";
import { AudioCache } from "@/games/void-racer/deviceOutput/audio/eventBasedSounds/AudioCache";

// Sounds of the game's own menus (between rounds, end of game).
export class MenuSoundPlayer implements ISoundPlayer {
  constructor(private audioCache: AudioCache) {}

  play(events: GameEvent[]): void {
    for (const ev of events) {
      if (ev.type === 'PlayerReadyForNextRound') this.tryPlay('player_ready', 0.8);
    }
  }

  private tryPlay(key: string, volume: number): void {
    const audio = this.audioCache.get(key);
    try {
      audio.currentTime = 0;
      audio.volume = volume;
      void audio.play();
    } catch {
      // Ignore autoplay errors; user interaction will allow subsequent plays
    }
  }
}
