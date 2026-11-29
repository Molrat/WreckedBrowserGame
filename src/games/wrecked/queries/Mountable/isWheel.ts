import { Identifiable } from '@/engine/state/components/Identifiable';
import { Mountable } from '@/engine/state/components/Mountable';

export function isWheel(e: Identifiable): e is Identifiable & Mountable {
  return 'isFrontWheel' in e && 'mountedOnId' in e;
}
