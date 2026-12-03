import type { SessionState } from '@/session/state/SessionState';
import type { ClientState } from '@/session/state/ClientState';
import type { SessionCommand } from '@/session/commands/SessionCommand';
import type { SettingDefinition } from '@/session/contract/SettingDefinition';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { SessionFeedback } from '@/session/client/SessionFeedback';

// What a client controller works with each frame. Controllers change the session only by sending commands.
export type ClientContext = {
  session: SessionState;
  client: ClientState;
  devices: LocalDevices;
  settings: SettingDefinition[];
  send(command: SessionCommand): void;
  feedback(kind: SessionFeedback): void;
  exitToHome(): void;
};
