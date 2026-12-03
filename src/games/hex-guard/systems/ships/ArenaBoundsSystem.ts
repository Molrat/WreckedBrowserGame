import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import type { IShip } from '@/games/hex-guard/queries/Ship/IShip';
import type { ICore } from '@/games/hex-guard/queries/Core/ICore';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';
import { isCore } from '@/games/hex-guard/queries/Core/isCore';
import { dotProduct, length, scale, subtract } from '@/engine/math/Vector2';
import { ARENA } from '@/games/hex-guard/config/arenaConstants';
import { HEXAGON_EDGE_NORMALS } from '@/games/hex-guard/math/hexagonEdgeNormals';

// Keeps ships inside the arena hexagon (centred on the origin) and out of the core: a ship that
// crosses an edge is put back on it and loses the speed that carried it across.
export class ArenaBoundsSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    const core = state.entities.find(isCore);
    for (const ship of state.entities.filter(isShip)) {
      this.keepInsideArena(ship);
      if (core) this.keepOutOfCore(ship, core);
    }
  }

  private keepInsideArena(ship: IShip): void {
    const limit = ARENA.arenaInradius - ship.hitRadius;
    for (const normal of HEXAGON_EDGE_NORMALS) {
      const over = dotProduct(ship.position, normal) - limit;
      if (over <= 0) continue;
      ship.position.x -= normal.x * over;
      ship.position.y -= normal.y * over;
      const outward = dotProduct(ship.velocity, normal);
      if (outward > 0) {
        ship.velocity.x -= normal.x * outward;
        ship.velocity.y -= normal.y * outward;
      }
    }
  }

  private keepOutOfCore(ship: IShip, core: ICore): void {
    const offset = subtract(ship.position, core.position);
    const dist = length(offset);
    const minDist = core.hitRadius + ship.hitRadius;
    if (dist >= minDist) return;
    const normal = dist === 0 ? { x: 1, y: 0 } : scale(offset, 1 / dist);
    ship.position.x = core.position.x + normal.x * minDist;
    ship.position.y = core.position.y + normal.y * minDist;
    const inward = dotProduct(ship.velocity, normal);
    if (inward < 0) {
      ship.velocity.x -= normal.x * inward;
      ship.velocity.y -= normal.y * inward;
    }
  }
}
