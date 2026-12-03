// Moves fraction t (0..1) of the way from angle a to angle b (radians), along the shorter way round.
export function lerpAngle(a: number, b: number, t: number): number {
  const fullTurn = Math.PI * 2;
  let delta = (b - a) % fullTurn;
  if (delta > Math.PI) delta -= fullTurn;
  if (delta < -Math.PI) delta += fullTurn;
  return a + delta * t;
}
