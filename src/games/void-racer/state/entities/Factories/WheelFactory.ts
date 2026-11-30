import type { CarPart } from '@/games/void-racer/state/entities/player/CarPart';
import { nextId } from '@/engine/utils/id';
import {
  TIRE_SHAPE,
  TIRE_FILL_COLOR,
  TIRE_BORDER_COLOR,
  TIRE_BORDER_WIDTH,
  TIRE_DEPTH,
} from '@/games/void-racer/config/carAppearanceConstants';
import { CAR_PHYSICS } from '@/games/void-racer/config/carPhysicsConstants';
import type { Vector2 } from '@/engine/math/Vector2';

type WheelPosition = 'FL' | 'FR' | 'RL' | 'RR';

const WHEEL_OFFSETS: Record<WheelPosition, { x: number; y: number; isFront: boolean }> = {
  FL: { x: CAR_PHYSICS.lengthToFrontAxle, y: CAR_PHYSICS.trackHalfWidth, isFront: true },
  FR: { x: CAR_PHYSICS.lengthToFrontAxle, y: -CAR_PHYSICS.trackHalfWidth, isFront: true },
  RL: { x: -CAR_PHYSICS.lengthToRearAxle, y: CAR_PHYSICS.trackHalfWidth, isFront: false },
  RR: { x: -CAR_PHYSICS.lengthToRearAxle, y: -CAR_PHYSICS.trackHalfWidth, isFront: false },
};

function createWheel(playerId: string, pos: WheelPosition): CarPart {
  const offset = WHEEL_OFFSETS[pos];
  return {
    id: nextId(),
    position: { x: 0, y: 0 },
    orientation: 0,
    shape: TIRE_SHAPE.map((v: Vector2) => ({ ...v })),
    fillColor: TIRE_FILL_COLOR,
    borderColor: TIRE_BORDER_COLOR,
    borderWidth: TIRE_BORDER_WIDTH,
    depth: TIRE_DEPTH,
    mountedOnId: playerId,
    relativePosition: { x: offset.x, y: offset.y },
    relativeOrientation: 0,
    isFrontWheel: offset.isFront,
  };
}

export function createWheelsForPlayer(playerId: string): CarPart[] {
  return [
    createWheel(playerId, 'FL'),
    createWheel(playerId, 'FR'),
    createWheel(playerId, 'RL'),
    createWheel(playerId, 'RR'),
  ];
}
