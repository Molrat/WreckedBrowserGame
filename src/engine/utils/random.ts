// The simulation's random generator (mulberry32). Systems and factories call random() instead of
// Math.random(). Its state lives in the simulation state (EngineSimState.rngState): withSimulationContext
// loads it before a step and saves it after, so the sequence survives a snapshot.
// Rendering and sound may keep using Math.random(): they are not part of the simulation.
let rngState = 1;

export function random(): number {
  rngState = (rngState + 0x6d2b79f5) | 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function loadRandomState(value: number): void {
  rngState = value | 0;
}

export function saveRandomState(): number {
  return rngState;
}
