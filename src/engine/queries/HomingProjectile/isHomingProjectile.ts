import { Identifiable } from '@/engine/state/components/Identifiable';
import { IHomingProjectile } from '@/engine/queries/HomingProjectile/IHomingProjectile';

export function isHomingProjectile(e: Identifiable): e is Identifiable & IHomingProjectile {
  return 'isHeatSeeking' in e && (e as Identifiable & IHomingProjectile).isHeatSeeking === true;
}
