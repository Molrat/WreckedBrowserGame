import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import type { ISystem } from '@/engine/core/ISystem';
import { isBoostable } from '@/engine/queries/Boostable/isBoostable';
import { applyBoost } from '@/engine/systems/BoostSystem/applyBoost';

export class BoostSystem implements ISystem {
  update(state: EngineState, _eventBus: EventBus, dt: number): void {

    for (const e of state.entities.filter(isBoostable)) {
      e.boostCooldown = Math.max(0, e.boostCooldown - dt);
      if (e.boostCooldown > 0) continue;
      applyBoost(e);
    }
  }
}
