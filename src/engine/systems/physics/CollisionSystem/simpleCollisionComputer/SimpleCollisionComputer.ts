import { Vector2, dotProduct, scale, add, perpendicular, length, subtract, rotate } from "@/engine/math/Vector2";
import { ICollisionComputer } from "@/engine/systems/physics/CollisionSystem/ICollisionComputer";
import { CollisionResult } from "@/engine/systems/physics/CollisionSystem/CollisionResult";
import { CollisionBody } from "@/engine/systems/physics/CollisionSystem/CollisionBody";
import { detectPolygonCollision } from "@/engine/math/collision/detectPolygonCollision";
import { CollisionManifold } from "@/engine/math/collision/CollisionManifold";
import { transformPolygonToWorld } from "@/engine/math/collision/transformPolygon";

export interface CollisionConfig {
  restitution: number;      // 0 = inelastic, 1 = elastic
  friction: number;          // tangential friction at contact (0-1)
  damagePerMps: number;     // damage per m/s relative velocity
};

export class SimpleCollisionComputer implements ICollisionComputer {
  constructor(private config: CollisionConfig) {}

  detectCollision(a: CollisionBody, b: CollisionBody): CollisionManifold | null {
    const polygonA = transformPolygonToWorld(a.shape, a.position, a.orientation);
    const polygonB = transformPolygonToWorld(b.shape, b.position, b.orientation);
    return detectPolygonCollision(polygonA, polygonB);
  }

  resolveCollision(a: CollisionBody, b: CollisionBody, m: CollisionManifold): CollisionResult | null {
    const rA = subtract(m.contactPoint, a.position);
    const rB = subtract(m.contactPoint, b.position);

    const vA = add(a.velocity, scale(perpendicular(rA), a.angularVelocity));
    const vB = add(b.velocity, scale(perpendicular(rB), b.angularVelocity));
    const relVel = subtract(vA, vB);
    const velAlongNormal = dotProduct(relVel, m.normal);

    if (velAlongNormal > 0) return null;

    const invIA = a.inverseMomentOfInertia;
    const invIB = b.inverseMomentOfInertia;
    const invMassSum = a.inverseMass + b.inverseMass;

    // Normal impulse
    const rAxN = rA.x * m.normal.y - rA.y * m.normal.x;
    const rBxN = rB.x * m.normal.y - rB.y * m.normal.x;
    const invMassN = invMassSum + rAxN * rAxN * invIA + rBxN * rBxN * invIB;
    const jN = -(1 + this.config.restitution) * velAlongNormal / invMassN;

    // Tangential (friction) impulse
    const tangent: Vector2 = { x: -m.normal.y, y: m.normal.x };
    const velAlongTangent = dotProduct(relVel, tangent);
    const rAxT = rA.x * tangent.y - rA.y * tangent.x;
    const rBxT = rB.x * tangent.y - rB.y * tangent.x;
    const invMassT = invMassSum + rAxT * rAxT * invIA + rBxT * rBxT * invIB;
    let jT = -velAlongTangent / invMassT;
    const maxFriction = this.config.friction * Math.abs(jN);
    jT = Math.max(-maxFriction, Math.min(maxFriction, jT));

    const totalImpulse = add(scale(m.normal, jN), scale(tangent, jT));
    const localA = rotate(rA, -a.orientation);
    const localB = rotate(rB, -b.orientation);

    return {
      impulseOnA: totalImpulse,
      impulseOnB: scale(totalImpulse, -1),
      contactPointLocalA: localA,
      contactPointLocalB: localB,
      damageA: length(relVel) * this.config.damagePerMps,
      damageB: length(relVel) * this.config.damagePerMps,
    };
  }
}
