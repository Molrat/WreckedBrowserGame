import type { IRenderer } from '@/engine/deviceOutput/graphics/IRenderer';
import type { ICameraRenderAPI } from '@/engine/deviceOutput/graphics/common/ICameraRenderAPI';
import type { GameState } from '@/games/hex-guard/state/GameState';
import type { Vector2 } from '@/engine/math/Vector2';
import { ARENA } from '@/games/hex-guard/config/arenaConstants';
import { regularPolygon } from '@/games/hex-guard/math/regularPolygon';

// Corner radius of the arena hexagon whose edges are arenaInradius from the centre.
const ARENA_CORNER_RADIUS = ARENA.arenaInradius / Math.cos(Math.PI / 6);

function closed(points: Vector2[]): Vector2[] {
  return [...points, points[0]];
}

// The first renderer of every frame: clears the canvas, then draws the grid, the enemies' spawn ring
// and the glowing arena wall.
export class ArenaBackgroundRenderer implements IRenderer<GameState> {
  private readonly arenaWall = closed(regularPolygon(6, ARENA_CORNER_RADIUS));
  private readonly spawnRing = closed(regularPolygon(48, ARENA.spawnRadius));

  render(_state: GameState, draw: ICameraRenderAPI): void {
    draw.clear();
    draw.fillBackground('#07070d');
    draw.drawGrid(2, 'rgba(255, 255, 255, 0.04)', 1);
    draw.drawLineSequence(this.spawnRing, 'rgba(255, 51, 102, 0.25)', 1, false);
    draw.drawLineSequence(this.arenaWall, 'rgba(0, 255, 255, 0.15)', 12, false);
    draw.drawLineSequence(this.arenaWall, 'rgba(0, 255, 255, 0.85)', 2, false);
  }
}
