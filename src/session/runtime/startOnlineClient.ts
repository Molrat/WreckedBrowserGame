import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import type { LocalSessionHandle } from '@/session/runtime/LocalSessionHandle';
import type { OnlineOptions } from '@/session/net/OnlineOptions';
import { AspectRatioInjector } from '@/engine/deviceInput/windowInput/AspectRatioInjector';
import { createSessionState } from '@/session/host/createSessionState';
import { createClientState } from '@/session/client/createClientState';
import { LocalClient } from '@/session/client/LocalClient';
import { LocalDevices } from '@/session/input/LocalDevices';
import { RelayConnection } from '@/session/net/RelayConnection';
import { isRoomJoined } from '@/session/net/relayMessageGuards';
import { SessionSounds } from '@/session/ui/SessionSounds';
import { sessionScreens } from '@/session/ui/sessionScreens';
import { RemoteClientLoop } from '@/session/runtime/RemoteClientLoop';
import { promoteToHost } from '@/session/runtime/promoteToHost';

// Joins someone's online game by room code. Rejects if the room doesn't exist.
export async function startOnlineClient<S extends EngineState, E extends AnyEvent>(
  definition: GameDefinition<S, E>, options: LocalSessionOptions, online: OnlineOptions, roomCode: string,
): Promise<LocalSessionHandle> {
  const relay = await RelayConnection.open(online.relayUrl, online.createSocket);
  relay.send({ type: 'hello', clientId: online.clientId, name: online.name });
  relay.send({ type: 'joinRoom', code: roomCode });
  const { code } = await relay.waitFor(isRoomJoined);
  // No await from here on: the host's first messages follow 'roomJoined' immediately.
  const game = definition.create({ cameraDraw: options.cameraDraw, screenDraw: options.screenDraw });
  const session = createSessionState(definition.settings);
  let active: { stop(): void } | null = null;   // the client loop, or the host loop after a migration
  const loop: RemoteClientLoop<S, E> = new RemoteClientLoop<S, E>({
    definition, game, session, relay,
    state: game.createState(session.settings),
    client: new LocalClient(),
    clientState: createClientState(online.clientId, 'client', online.name),
    devices: new LocalDevices(options.gamepads),
    viewInjectors: [new AspectRatioInjector()],
    screens: sessionScreens(),
    screenDraw: options.screenDraw,
    sounds: new SessionSounds(),
    roomCode: code,
    exitToHome: message => options.exitToHome(message),
    // The host left. If the relay chose this client, it becomes the host; otherwise the new host's snapshots follow.
    onHostChanged: (hostClientId, previousHostClientId) => {
      if (hostClientId !== online.clientId) return;
      loop.handOver();
      const hostLoop = promoteToHost(loop.parts, previousHostClientId, options);
      active = hostLoop;
      hostLoop.start();
    },
  });
  active = loop;
  relay.onClose(() => options.exitToHome('Lost the connection to the game server.'));
  loop.start();
  return { stop: () => active?.stop() };
}
