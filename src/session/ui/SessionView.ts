import type { SessionState } from '@/session/state/SessionState';
import type { ClientState } from '@/session/state/ClientState';
import type { SettingDefinition } from '@/session/contract/SettingDefinition';
import type { JoinPolicy } from '@/session/contract/JoinPolicy';
import type { ScoreLine } from '@/session/contract/ScoreLine';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';

// Everything the session's screens show, gathered once per frame.
export type SessionView = {
  session: SessionState;
  client: ClientState;
  title: string;
  roomCode: string | null;         // online: the code others join with
  minPlayers: number;
  maxPlayers: number;
  joinPolicy: JoinPolicy;
  settings: SettingDefinition[];
  seatColors: string[];
  freeLocalDevices: number;          // connected local controllers without a seat
  scores(): ScoreLine[];
  drawControls(draw: IScreenRenderAPI, x: number, y: number): void;
};
