import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { IInputInjector } from '@/engine/deviceInput/IInputInjector';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { SessionState } from '@/session/state/SessionState';
import type { ClientState } from '@/session/state/ClientState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { LocalClient } from '@/session/client/LocalClient';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionSounds } from '@/session/ui/SessionSounds';
import type { RelayConnection } from '@/session/net/RelayConnection';

// Everything a remote client's loop drives, built by startOnlineClient.
export type RemoteClientParts<S extends EngineState, E extends AnyEvent> = {
  definition: GameDefinition<S, E>;
  game: GameInstance<S, E>;
  state: S;                         // this client's copy of the host's game state
  session: SessionState;            // this client's copy of the host's session state
  relay: RelayConnection;
  client: LocalClient;
  clientState: ClientState;
  devices: LocalDevices;
  viewInjectors: IInputInjector<S>[];
  screens: ISessionScreen[];
  screenDraw: IScreenRenderAPI;
  sounds: SessionSounds;
  roomCode: string;
  exitToHome(message?: string): void;
  onHostChanged(hostClientId: string, previousHostClientId: string): void;
};
