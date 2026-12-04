import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { IInputInjector } from '@/engine/deviceInput/IInputInjector';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { SessionHost } from '@/session/host/SessionHost';
import type { ClientState } from '@/session/state/ClientState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { SessionSeatRouter } from '@/session/input/SessionSeatRouter';
import type { LocalClient } from '@/session/client/LocalClient';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionSounds } from '@/session/ui/SessionSounds';
import type { IFrameClock } from '@/session/runtime/clock/IFrameClock';

// Everything a session loop drives, built by startLocalSession.
export type SessionLoopParts<S extends EngineState, E extends AnyEvent> = {
  definition: GameDefinition<S, E>;
  game: GameInstance<S, E>;
  host: SessionHost<S, E>;
  client: LocalClient;
  clientState: ClientState;
  devices: LocalDevices;
  router: SessionSeatRouter;
  viewInjectors: IInputInjector<S>[];
  screens: ISessionScreen[];
  screenDraw: IScreenRenderAPI;
  sounds: SessionSounds;
  exitToHome(): void;
  roomCode?: string;
  network?: { afterFrame(events: E[], seconds: number): void };   // an online host's network
  onStop?(): void;
  clock?: IFrameClock;   // default: requestAnimationFrame
};
