import type { EventBus } from '@/engine/core/EventBus';
import type { EngineState } from '@/engine/core/EngineState';
import type { ISystem } from '@/engine/core/ISystem';

// Must be the last system: makes this step's input the "previous" input of the next step.
export class SetPreviousButtonsSystem implements ISystem {
    update(state: EngineState, _eventBus: EventBus, _deltaTime: number): void {
        for (const seat of state.seatInputs) {
            seat.previous = { ...seat.current };
        }
    }
}
