import type { EventBus } from '@/engine/core/EventBus';
import { isControllable } from "@/engine/queries/Controllable/isControllable";
import type { EngineState } from '@/engine/core/EngineState';
import type { ISystem } from '@/engine/core/ISystem';

export class AssignButtonsToPlayerSystem implements ISystem {
    update(state: EngineState, eventBus: EventBus, dt: number): void {
        // Implementation would go here
        state.entities
            .filter(isControllable)
            .forEach(player => {
                const controller = state.input.gamePads
                    .find(c => c.id === player.controllerId);
                const previousController = state.input.previousGamepads
                    .find(c => c.id === player.controllerId);
                if (controller) {
                    player.currentGamepad = { ...controller };
                }
                if (previousController)
                {
                    player.previousGamepad =  { ...previousController };
                }
            });
        }
    }