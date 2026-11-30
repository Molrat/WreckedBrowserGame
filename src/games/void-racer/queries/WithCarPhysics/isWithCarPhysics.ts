import type { Identifiable } from '@/engine/state/components/Identifiable';
import { ICarState } from '@/games/void-racer/queries/WithCarPhysics/ICarState';

export function isWithCarPhysics(e: Identifiable): e is Identifiable & ICarState {
  return 'position' in e && 'angularVelocity' in e && 'throttle' in e;
}
