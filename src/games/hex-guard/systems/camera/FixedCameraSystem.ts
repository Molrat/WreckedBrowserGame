import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import type { ISystem } from '@/engine/core/ISystem';
import type { Vector2 } from '@/engine/math/Vector2';

// A view system that holds the camera still on a circle of the given radius (meters), whatever the
// window's shape, so the whole arena is always on screen.
export class FixedCameraSystem implements ISystem {
  constructor(private readonly center: Vector2, private readonly radius: number) {}

  update(state: EngineState, _eventBus: EventBus, _dt: number): void {
    const aspect = state.aspectRatio > 0 ? state.aspectRatio : 1;
    const size = 2 * this.radius;
    const camera = state.camera;
    camera.position.x = this.center.x;
    camera.position.y = this.center.y;
    camera.width = aspect >= 1 ? size * aspect : size;
    camera.height = aspect >= 1 ? size : size / aspect;
    camera.velocity.x = 0;
    camera.velocity.y = 0;
    camera.widthVelocity = 0;
    camera.heightVelocity = 0;
  }
}
