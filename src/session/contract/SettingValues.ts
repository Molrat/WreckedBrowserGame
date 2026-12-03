import type { SettingValue } from '@/session/contract/SettingValue';

// The chosen value of every game setting, by setting key.
export type SettingValues = Record<string, SettingValue>;
