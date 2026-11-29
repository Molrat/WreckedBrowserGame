import type { Damageable } from '@/game/state/components/Damageable';
import type { Physical } from '@/game/state/components/Physical';
import type { Identifiable } from '@/game/state/components/Identifiable';
import type { Scorable } from '@/game/state/components/Scorable';
import type { Boostable } from '@/game/state/components/Boostable';
import type { Solid } from '@/game/state/components/Solid';
import type { ActionIntent } from '@/game/state/components/ActionIntent';
import type { Targetable } from '@/game/state/components/Targetable';
import type { CameraTarget } from '@/game/state/components/CameraTarget';
import { Controllable } from '@/game/state/components/Controllable';
import { WithCarState } from '@/game/state/components/car/WithCarState';
import { Movable } from '../../components/Movable';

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