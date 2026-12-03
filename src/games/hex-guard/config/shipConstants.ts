// How a ship handles. Speeds in m/s, times in seconds.
export const SHIP = {
  length: 1.6,            // m, nose to tail
  hitRadius: 0.7,         // m
  acceleration: 55,       // m/s² at full stick
  drag: 4,                // 1/s, top speed = acceleration / drag
  deadZone: 0.15,         // left stick below this does nothing
  aimThreshold: 0.5,      // right stick beyond this aims and fires
  triggerThreshold: 0.5,  // R2 beyond this fires ahead
  fireCooldown: 0.14,     // s between shots
  borderWidth: 3,         // px
  depth: 20,
} as const;
