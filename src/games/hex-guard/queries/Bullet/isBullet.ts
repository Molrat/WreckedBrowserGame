import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { IBullet } from '@/games/hex-guard/queries/Bullet/IBullet';

export function isBullet(e: Identifiable): e is IBullet {
  return 'shape' in e && 'velocity' in e && 'lifetime' in e && 'hitRadius' in e && 'shooterId' in e;
}
