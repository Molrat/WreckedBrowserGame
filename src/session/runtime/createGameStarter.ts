import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { GameStarter } from '@/session/runtime/GameStarter';
import { startLocalSession } from '@/session/runtime/startLocalSession';
import { startOnlineHost } from '@/session/runtime/startOnlineHost';
import { startOnlineClient } from '@/session/runtime/startOnlineClient';

export function createGameStarter<S extends EngineState, E extends AnyEvent>(definition: GameDefinition<S, E>): GameStarter {
  return {
    local: options => startLocalSession(definition, options),
    host: (options, online) => startOnlineHost(definition, options, online),
    join: (options, online, roomCode) => startOnlineClient(definition, options, online, roomCode),
  };
}
