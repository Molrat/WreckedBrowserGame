import type { GameStarter } from '@/session/runtime/GameStarter';

// A game on the home page. load() fetches the game's code only when someone plays it.
export type GameEntry = {
  id: string;
  title: string;
  description: string;
  color: string;
  load(): Promise<GameStarter>;
};
