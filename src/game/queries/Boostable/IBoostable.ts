import type { AppliedImpulse } from '@/game/state/components/physics/AppliedImpulse';
import type { Boostable } from '@/game/state/components/Boostable';
import type { ActionIntent } from '@/game/state/components/ActionIntent';

export interface IBoostable extends Boostable, ActionIntent {
  impulses: AppliedImpulse[];
  orientation: number;
}
