import type { EventBus } from '@/engine/core/EventBus';
import type { EngineState } from '@/engine/core/EngineState';
import type { ISystem } from '@/engine/core/ISystem';

export class SetPreviousButtonsSystem implements ISystem {
    update(state: EngineState, eventBus: EventBus, deltaTime: number): void {
        state.input.previousGamepads = state.input.gamePads.map(controller => ({ ...controller }) );
    }
}