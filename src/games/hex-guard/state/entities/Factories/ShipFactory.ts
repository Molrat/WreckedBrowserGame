import type { Ship } from '@/games/hex-guard/state/entities/Ship';
import type { Vector2 } from '@/engine/math/Vector2';
import { nextId } from '@/engine/utils/id';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { SHIP } from '@/games/hex-guard/config/shipConstants';

export class ShipFactory {
  // A triangle pointing along local +X, flown by the given seat.
  static create(seatId: string, name: string, color: string, position: Vector2, orientation: number): Ship {
    const nose = SHIP.length * 0.55;
    const tail = SHIP.length * 0.45;
    return {
      id: nextId(),
      name,
      position: { ...position },
      orientation,
      shape: [{ x: nose, y: 0 }, { x: -tail, y: tail * 0.85 }, { x: -tail, y: -tail * 0.85 }],
      fillColor: `${color}33`,
      borderColor: color,
      borderWidth: SHIP.borderWidth,
      depth: SHIP.depth,
      velocity: { x: 0, y: 0 },
      angularVelocity: 0,
      mass: 1,
      momentOfInertia: 1,
      forces: [],
      impulses: [],
      seatId,
      currentGamepad: createNeutralGamepad(seatId),
      previousGamepad: createNeutralGamepad(seatId),
      hitRadius: SHIP.hitRadius,
      gunCooldown: 0,
      kills: 0,
      resultsAcknowledged: false,
    };
  }
}
