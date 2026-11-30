import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Physical } from '@/engine/state/components/Physical';

export type Platform = Identifiable & Physical & {
  platformIndex: number;  // Sequential index (1, 2, 3, ...)
  nextPlatformId: string | null;  // ID of the next platform in the chain
};
