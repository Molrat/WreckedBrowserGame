import type { SessionState } from '@/session/state/SessionState';
import type { SettingDefinition } from '@/session/contract/SettingDefinition';

// Steps a game setting to its next or previous option, wrapping around. Only in the lobby.
export function changeSetting(state: SessionState, key: string, step: 1 | -1, settings: SettingDefinition[]): void {
  if (state.phase === 'inGame') return;
  const setting = settings.find(s => s.key === key);
  if (!setting) return;
  const count = setting.options.length;
  const current = setting.options.findIndex(o => o.value === state.settings[key]);
  const next = (((current === -1 ? setting.defaultIndex : current) + step) % count + count) % count;
  state.settings[key] = setting.options[next].value;
}
