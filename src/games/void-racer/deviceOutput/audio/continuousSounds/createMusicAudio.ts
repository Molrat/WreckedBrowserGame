// A silent, preloaded audio element for a music track; the player fades it in.
export function createMusicAudio(url: string): HTMLAudioElement {
  const audio = new Audio(url);
  audio.preload = 'auto';
  audio.volume = 0;
  return audio;
}
