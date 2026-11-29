import type { GameState } from '@/game/state/GameState';
import type { EventBus } from '@/game/events/EventBus';
import type { ISystem } from '@/game/systems/ISystem';
import { isKinematic } from '@/game/queries/Kinematic/isKinematic';

export class KinematicMotionSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, dt: number): void {
    for (const e of state.entities.filter(isKinematic)) {
      e.position.x += e.velocity.x * dt;
      e.position.y += e.velocity.y * dt;
      e.orientation += e.angularVelocity * dt;
    }
  }
}
