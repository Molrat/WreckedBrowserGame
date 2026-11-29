
export type Damaging = {
  damage: number;
  ownerId: string;
  impulseMagnitude: number;
  destroyOnHit: boolean;
  projectileType: string; // game-defined projectile id
};
