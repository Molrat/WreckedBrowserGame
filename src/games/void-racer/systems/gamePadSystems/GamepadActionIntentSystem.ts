import { EventBus } from "@/games/void-racer/events/EventBus";
import { GameState } from "@/games/void-racer/state/GameState";
import { ISystem } from "@/games/void-racer/systems/ISystem";
import { Identifiable } from "@/engine/state/components/Identifiable";
import { Controllable } from "@/engine/state/components/Controllable";
import { ActionIntent } from "@/engine/state/components/ActionIntent";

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
