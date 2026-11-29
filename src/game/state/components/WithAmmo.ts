
export type WithAmmo = {
  currentAmmo: number;
  maxAmmo: number;
  projectileType: string; // game-defined projectile id
  fireRate: number | null; // shots per second, null for single-shot weapons
  fireCooldown: number;    // seconds until next shot allowed
};
