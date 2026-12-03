// Entity ids come from one counter. The counter's value lives in the simulation state
// (EngineSimState.nextEntityId): withSimulationContext loads it before a step and saves it after,
// so ids continue correctly when another machine takes over the simulation.
let counter = 0;

export function nextId(): string {
  counter += 1;
  return String(counter);
}

export function loadIdCounter(value: number): void {
  counter = value;
}

export function saveIdCounter(): number {
  return counter;
}
