import { ProjectileType } from './ProjectileType';

export type Damaging = {
  damage: number;
  ownerId: string;
  impulseMagnitude: number;
  destroyOnHit: boolean;
  projectileType: ProjectileType;
};
