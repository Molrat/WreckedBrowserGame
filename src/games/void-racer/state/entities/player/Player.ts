import type { Damageable } from '@/engine/state/components/Damageable';
import type { Physical } from '@/engine/state/components/Physical';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Scorable } from '@/games/void-racer/state/components/Scorable';
import type { Boostable } from '@/engine/state/components/Boostable';
import type { Solid } from '@/engine/state/components/Solid';
import type { ActionIntent } from '@/engine/state/components/ActionIntent';
import type { Targetable } from '@/engine/state/components/Targetable';
import type { CameraTarget } from '@/engine/state/components/CameraTarget';
import { Controllable } from '@/engine/state/components/Controllable';
import { WithCarState } from '@/games/void-racer/state/components/car/WithCarState';
import { Movable } from '@/engine/state/components/Movable';

export type Player = 
  Identifiable 
  & Physical 
  & Movable 
  & Controllable 
  & WithCarState 
  & Damageable 
  & Scorable
  & Boostable
  & Solid
  & Targetable
  & CameraTarget
  & ActionIntent;