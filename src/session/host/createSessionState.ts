import type { SessionState } from '@/session/state/SessionState';
import type { SettingDefinition } from '@/session/contract/SettingDefinition';
import type { SettingValues } from '@/session/contract/SettingValues';

// An empty lobby with every game setting at its default.
export function createSessionState(settings: SettingDefinition[]): SessionState {
  const values: SettingValues = {};
  for (const setting of settings) values[setting.key] = setting.options[setting.defaultIndex].value;
  return { phase: 'lobby', countdownSeconds: 0, settings: values, seats: [], pausedBySeatId: null, endMatchRequested: false };
}
