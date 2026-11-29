import type { AppliedImpulse } from '@/engine/state/components/physics/AppliedImpulse';
import type { Boostable } from '@/engine/state/components/Boostable';
import type { ActionIntent } from '@/engine/state/components/ActionIntent';

export interface IBoostable extends Boostable, ActionIntent {
  impulses: AppliedImpulse[];
  orientation: number;
}
