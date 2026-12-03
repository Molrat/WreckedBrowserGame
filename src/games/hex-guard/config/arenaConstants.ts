// The arena around the core, in meters. The core sits at the origin.
export const ARENA = {
  coreRadius: 3,          // m, corner radius of the core hexagon (also its hit radius)
  coreMaxHealth: 20,
  arenaInradius: 18,      // m, ships stay inside the hexagon with this centre-to-edge distance
  spawnRadius: 25,        // m, enemies appear on this ring, outside the arena
  viewRadius: 26,         // m, the camera always shows at least this far from the core
  shipStartRadius: 6,     // m, where new ships appear around the core
} as const;
