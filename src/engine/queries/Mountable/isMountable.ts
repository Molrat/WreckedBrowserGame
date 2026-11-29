import { Identifiable } from '@/engine/state/components/Identifiable';
import { Mountable } from '@/engine/state/components/Mountable';

export function isMountable(e: Identifiable): e is Identifiable & Mountable {
  return 'mountedOnId' in e;
}
