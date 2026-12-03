// A ship's shot.
export const BULLET = {
  speed: 32,        // m/s
  lifetime: 1,      // s, so the range is speed × lifetime
  damage: 1,
  hitRadius: 0.3,   // m
  size: 0.3,        // m, drawn radius
  depth: 15,
} as const;
