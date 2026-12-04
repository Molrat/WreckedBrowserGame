import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import type { LocalSessionHandle } from '@/session/runtime/LocalSessionHandle';
import type { OnlineOptions } from '@/session/net/OnlineOptions';
import { SessionHost } from '@/session/host/SessionHost';
import { ONLINE_HOST_OPTIONS } from '@/session/host/SessionHostOptions';
import { createClientState } from '@/session/client/createClientState';
import { LocalClient } from '@/session/client/LocalClient';
import { LocalDevices } from '@/session/input/LocalDevices';
import { RelayConnection } from '@/session/net/RelayConnection';
import { announceRoom } from '@/session/net/announceRoom';
import { isRoomCreated } from '@/session/net/relayMessageGuards';
import { createHostLoop } from '@/session/runtime/createHostLoop';

// Hosts an online game: this page simulates it, as in local play, and the relay connects other
// players to it. Local controllers play here too.
export async function startOnlineHost<S extends EngineState, E extends AnyEvent>(
  definition: GameDefinition<S, E>, options: LocalSessionOptions, online: OnlineOptions,
): Promise<LocalSessionHandle> {
  const relay = await RelayConnection.open(online.relayUrl, online.createSocket);
  relay.send({ type: 'hello', clientId: online.clientId, name: online.name });
  const game = definition.create({ cameraDraw: options.cameraDraw, screenDraw: options.screenDraw });
  const host = new SessionHost(definition, game, ONLINE_HOST_OPTIONS);
  relay.send({ type: 'createRoom', room: announceRoom(definition.id, definition.title, definition.maxPlayers, online.name, host.session) });
  const { code } = await relay.waitFor(isRoomCreated);
  const loop = createHostLoop({
    definition, game, host, relay, roomCode: code,
    client: new LocalClient(),
    clientState: createClientState(online.clientId, 'host', online.name),
    devices: new LocalDevices(options.gamepads),
  }, options);
  relay.onClose(() => options.exitToHome('Lost the connection to the game server.'));
  loop.start();
  return { stop: () => loop.stop() };
}
