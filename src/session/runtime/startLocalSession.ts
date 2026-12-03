import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import { AspectRatioInjector } from '@/engine/deviceInput/windowInput/AspectRatioInjector';
import { SessionHost } from '@/session/host/SessionHost';
import { createClientState } from '@/session/client/createClientState';
import { LocalClient } from '@/session/client/LocalClient';
import { LocalDevices } from '@/session/input/LocalDevices';
import { SessionSeatRouter } from '@/session/input/SessionSeatRouter';
import { SessionSounds } from '@/session/ui/SessionSounds';
import { sessionScreens } from '@/session/ui/sessionScreens';
import { SessionLoop } from '@/session/runtime/SessionLoop';
import type { LocalSessionHandle } from '@/session/runtime/LocalSessionHandle';

// Starts a game for players on this machine: lobby, matches, joining, pausing and leaving included.
// The host and the only client live in this page, so commands apply at once.
export function startLocalSession<S extends EngineState, E extends AnyEvent>(
  definition: GameDefinition<S, E>, options: LocalSessionOptions,
): LocalSessionHandle {
  const game = definition.create({ cameraDraw: options.cameraDraw, screenDraw: options.screenDraw });
  const host = new SessionHost(definition, game);
  const clientState = createClientState('local', 'local');
  const devices = new LocalDevices(options.gamepads);
  const loop = new SessionLoop({
    definition, game, host, clientState, devices,
    client: new LocalClient(),
    router: new SessionSeatRouter(host.session, clientState, devices),
    viewInjectors: [new AspectRatioInjector()],
    screens: sessionScreens(),
    screenDraw: options.screenDraw,
    sounds: new SessionSounds(),
    exitToHome: () => options.exitToHome(),
  });
  loop.start();
  return { stop: () => loop.stop() };
}
