import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Physical } from '@/engine/state/components/Physical';
import type { Textable } from '@/engine/state/components/Textable';

export interface IPlatform extends Identifiable, Physical {
  platformIndex: number;
  nextPlatformId: string | null;
}
