import { Identifiable } from '@/engine/state/components/Identifiable';
import { Mountable } from '@/engine/state/components/Mountable';

export function isFrontWheel(e: Identifiable): e is Identifiable & Mountable {
  return 'isFrontWheel' in e && e.isFrontWheel === true && 'mountedOnId' in e;
}
