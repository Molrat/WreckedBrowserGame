import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import type { LocalSessionHandle } from '@/session/runtime/LocalSessionHandle';
import type { OnlineOptions } from '@/session/net/OnlineOptions';

// The three ways to play one game, without the shell needing to know the game's state types.
export type GameStarter = {
  local(options: LocalSessionOptions): LocalSessionHandle;
  host(options: LocalSessionOptions, online: OnlineOptions): Promise<LocalSessionHandle>;
  join(options: LocalSessionOptions, online: OnlineOptions, roomCode: string): Promise<LocalSessionHandle>;
};
