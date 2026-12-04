import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import type { LocalSessionHandle } from '@/session/runtime/LocalSessionHandle';
import type { OnlineOptions } from '@/session/net/OnlineOptions';
import { AspectRatioInjector } from '@/engine/deviceInput/windowInput/AspectRatioInjector';
import { SessionHost } from '@/session/host/SessionHost';
import { ONLINE_HOST_OPTIONS } from '@/session/host/SessionHostOptions';
import { createClientState } from '@/session/client/createClientState';
import { LocalClient } from '@/session/client/LocalClient';
import { LocalDevices } from '@/session/input/LocalDevices';
import { RemoteInputStore } from '@/session/input/RemoteInputStore';
import { SessionSeatRouter } from '@/session/input/SessionSeatRouter';
import { RelayConnection } from '@/session/net/RelayConnection';
import { HostNetwork } from '@/session/net/HostNetwork';
import { announceRoom } from '@/session/net/announceRoom';
import { isRoomCreated } from '@/session/net/relayMessageGuards';
import { SessionSounds } from '@/session/ui/SessionSounds';
import { sessionScreens } from '@/session/ui/sessionScreens';
import { SessionLoop } from '@/session/runtime/SessionLoop';
import { BackgroundSafeClock } from '@/session/runtime/clock/BackgroundSafeClock';

// Hosts an online game: this page simulates it, as in local play, and the relay connects other
// players to it. Local controllers play here too.
export async function startOnlineHost<S extends EngineState, E extends AnyEvent>(
  definition: GameDefinition<S, E>, options: LocalSessionOptions, online: OnlineOptions,
): Promise<LocalSessionHandle> {
  const relay = await RelayConnection.open(online.relayUrl, online.createSocket);
  relay.send({ type: 'hello', clientId: online.clientId, name: online.name });
  const game = definition.create({ cameraDraw: options.cameraDraw, screenDraw: options.screenDraw });
  const host = new SessionHost(definition, game, ONLINE_HOST_OPTIONS);
  const announce = () => announceRoom(definition.id, definition.title, definition.maxPlayers, online.name, host.session);
  relay.send({ type: 'createRoom', room: announce() });
  const { code } = await relay.waitFor(isRoomCreated);
  const clientState = createClientState(online.clientId, 'host', online.name);
  const devices = new LocalDevices(options.gamepads);
  const remote = new RemoteInputStore();
  const loop = new SessionLoop({
    definition, game, host, clientState, devices,
    client: new LocalClient(),
    router: new SessionSeatRouter(host.session, clientState, devices, remote),
    viewInjectors: [new AspectRatioInjector()],
    screens: sessionScreens(),
    screenDraw: options.screenDraw,
    sounds: new SessionSounds(),
    exitToHome: () => options.exitToHome(),
    roomCode: code,
    network: new HostNetwork(relay, host, remote, announce),
    onStop: () => relay.close(),
    clock: new BackgroundSafeClock(),
  });
  relay.onClose(() => options.exitToHome('Lost the connection to the game server.'));
  loop.start();
  return { stop: () => loop.stop() };
}
