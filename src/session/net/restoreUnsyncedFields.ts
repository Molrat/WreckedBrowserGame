import type { EngineState } from '@/engine/core/EngineState';
import type { GamepadState } from '@/engine/state/input/GamepadState';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';

type MaybeControlled = { seatId?: unknown; currentGamepad?: GamepadState; previousGamepad?: GamepadState };

// Snapshots leave out what only the simulation needs (see unsyncedEntityKeys). Before a client's copy of the
// state can be stepped, every controlled entity gets neutral input back; the next step's seat input replaces it.
// Dead entities too: a game may bring them back in the middle of a step.
export function restoreUnsyncedFields(state: EngineState): void {
  for (const entity of [...state.entities, ...state.deadEntities] as MaybeControlled[]) {
    if (typeof entity.seatId !== 'string' || entity.currentGamepad) continue;
    entity.currentGamepad = createNeutralGamepad(entity.seatId);
    entity.previousGamepad = createNeutralGamepad(entity.seatId);
  }
}
