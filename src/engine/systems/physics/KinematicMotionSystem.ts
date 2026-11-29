import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import type { ISystem } from '@/engine/core/ISystem';
import { isKinematic } from '@/engine/queries/Kinematic/isKinematic';

export class KinematicMotionSystem implements ISystem {
  update(state: EngineState, _eventBus: EventBus, dt: number): void {
    for (const e of state.entities.filter(isKinematic)) {
      e.position.x += e.velocity.x * dt;
      e.position.y += e.velocity.y * dt;
      e.orientation += e.angularVelocity * dt;
    }
  }
}
