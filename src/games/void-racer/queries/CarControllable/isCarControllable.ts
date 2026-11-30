import type { Identifiable } from '@/engine/state/components/Identifiable';
import { IControllable } from '@/engine/queries/Controllable/IControllable';
import { ICarControllable } from '@/games/void-racer/queries/CarControllable/ICarControllable';

export function isCarControllable(e: Identifiable): e is Identifiable & ICarControllable & IControllable & 
  {  
    frontWheelAngle: number,
    maxSteeringAngle: number,
    maxSteeringWheelAngle: number
  } 
{
  return 'velocity' in e && 'throttle' in e && 'currentGamepad' in e;
}
