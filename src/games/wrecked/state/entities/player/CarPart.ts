import { Identifiable } from '@/engine/state/components/Identifiable';
import { Physical } from '@/engine/state/components/Physical';
import { Mountable } from '@/engine/state/components/Mountable';

export type CarPart = Identifiable & Physical & Mountable & {
  isFrontWheel: boolean;
};
