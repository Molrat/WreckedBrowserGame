import type { JoinPolicy } from '@/session/contract/JoinPolicy';
import type { SettingDefinition } from '@/session/contract/SettingDefinition';

// The parts of a game definition that decide whether and how a command applies.
export type SessionRules = {
  maxPlayers: number;
  joinPolicy: JoinPolicy;
  settings: SettingDefinition[];
  colorCount: number;
};
