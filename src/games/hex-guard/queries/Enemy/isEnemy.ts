import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { IEnemy } from '@/games/hex-guard/queries/Enemy/IEnemy';

export function isEnemy(e: Identifiable): e is IEnemy {
  return 'shape' in e && 'velocity' in e && 'health' in e && 'hitRadius' in e && 'seekSpeed' in e;
}
