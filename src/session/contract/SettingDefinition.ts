import type { SettingOption } from '@/session/contract/SettingOption';

// One game setting the lobby shows. Before a match the host steps through its options.
export type SettingDefinition = {
  key: string;
  label: string;
  options: SettingOption[];
  defaultIndex: number;
};
