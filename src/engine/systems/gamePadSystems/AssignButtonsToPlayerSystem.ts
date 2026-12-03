import type { EventBus } from '@/engine/core/EventBus';
import { isControllable } from "@/engine/queries/Controllable/isControllable";
import type { EngineState } from '@/engine/core/EngineState';
import type { ISystem } from '@/engine/core/ISystem';

// Copies each seat's input onto the entities that seat controls. A seat without input keeps its last state.
export class AssignButtonsToPlayerSystem implements ISystem {
    update(state: EngineState, _eventBus: EventBus, _dt: number): void {
        for (const entity of state.entities.filter(isControllable)) {
            const seat = state.seatInputs.find(s => s.seatId === entity.seatId);
            if (!seat) continue;
            entity.currentGamepad = { ...seat.current };
            entity.previousGamepad = { ...seat.previous };
        }
    }
}
