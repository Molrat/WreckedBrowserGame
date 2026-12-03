import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import type { LocalSessionHandle } from '@/session/runtime/LocalSessionHandle';

// A game on the home page. start() loads the game's code only when someone plays it.
export type GameEntry = {
  id: string;
  title: string;
  description: string;
  color: string;
  start(options: LocalSessionOptions): Promise<LocalSessionHandle>;
};
