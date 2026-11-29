import { EventBus } from "@/game/events/EventBus";
import { GameState } from "@/game/state/GameState";
import { ISystem } from "@/game/systems/ISystem";
import { Identifiable } from "@/game/state/components/Identifiable";
import { Controllable } from "@/game/state/components/Controllable";
import { ActionIntent } from "@/game/state/components/ActionIntent";

function isGamepadActor(e: Identifiable): e is Identifiable & Controllable & ActionIntent {
  return 'currentGamepad' in e && 'previousGamepad' in e && 'firePressed' in e;
}

// Translates gamepad buttons into ActionIntent, so gameplay systems never read buttons directly.
export class GamepadActionIntentSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    for (const e of state.entities.filter(isGamepadActor)) {
      const now = e.currentGamepad;
      const before = e.previousGamepad;
      e.fireHeld = now.cross;
      e.firePressed = now.cross && !before.cross;
      e.dropPressed = now.triangle && !before.triangle;
      e.boostLeft = now.l1;
      e.boostRight = now.r1;
      e.boostBack = now.square;
    }
  }
}
