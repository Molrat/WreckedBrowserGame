import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { SessionHost } from '@/session/host/SessionHost';
import type { ClientState } from '@/session/state/ClientState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { LocalClient } from '@/session/client/LocalClient';
import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import type { RelayConnection } from '@/session/net/RelayConnection';
import { AspectRatioInjector } from '@/engine/deviceInput/windowInput/AspectRatioInjector';
import { RemoteInputStore } from '@/session/input/RemoteInputStore';
import { SessionSeatRouter } from '@/session/input/SessionSeatRouter';
import { HostNetwork } from '@/session/net/HostNetwork';
import { announceRoom } from '@/session/net/announceRoom';
import { SessionSounds } from '@/session/ui/SessionSounds';
import { sessionScreens } from '@/session/ui/sessionScreens';
import { SessionLoop } from '@/session/runtime/SessionLoop';
import { BackgroundSafeClock } from '@/session/runtime/clock/BackgroundSafeClock';

// What an online host's loop is made of, whether it created the room or took it over.
export type HostLoopParts<S extends EngineState, E extends AnyEvent> = {
  definition: GameDefinition<S, E>;
  game: GameInstance<S, E>;
  host: SessionHost<S, E>;
  client: LocalClient;
  clientState: ClientState;
  devices: LocalDevices;
  relay: RelayConnection;
  roomCode: string;
};

// The loop of an online host: this page simulates, and the network sends clients its snapshots.
export function createHostLoop<S extends EngineState, E extends AnyEvent>(
  parts: HostLoopParts<S, E>, options: LocalSessionOptions,
): SessionLoop<S, E> {
  const { definition, host, clientState, devices, relay } = parts;
  const name = clientState.playerName ?? 'Host';
  const announce = () => announceRoom(definition.id, definition.title, definition.maxPlayers, name, host.session);
  const remote = new RemoteInputStore();
  return new SessionLoop<S, E>({
    definition, game: parts.game, host, clientState, devices,
    client: parts.client,
    router: new SessionSeatRouter(host.session, clientState, devices, remote),
    viewInjectors: [new AspectRatioInjector()],
    screens: sessionScreens(),
    screenDraw: options.screenDraw,
    sounds: new SessionSounds(),
    exitToHome: () => options.exitToHome(),
    roomCode: parts.roomCode,
    network: new HostNetwork(relay, host, remote, announce),
    onStop: () => relay.close(),
    clock: new BackgroundSafeClock(),
  });
}
