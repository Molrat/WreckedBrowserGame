import { Movable } from '@/engine/state/components/Movable';
import { Damaging } from '@/engine/state/components/Damaging';
import { Positionable } from '@/engine/state/components/Positionable';
import { HeatSeeking } from '@/engine/state/components/HeatSeeking';

export interface IHomingProjectile extends Positionable, Movable, Damaging, HeatSeeking {
}
