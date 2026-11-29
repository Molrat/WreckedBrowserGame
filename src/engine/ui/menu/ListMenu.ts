import type { EngineState } from "@/engine/core/EngineState";
import type { AnyEvent } from "@/engine/core/EngineEvent";
import type { EventBus } from "@/engine/core/EventBus";
import type { GamepadButton } from "@/engine/state/input/gamepadButtons";
import type { MenuCursor } from "@/engine/ui/menu/MenuCursor";

export type MenuAction<S extends EngineState, E extends AnyEvent> = (state: S, eventBus: EventBus<E>) => void;

export type MenuItem<S extends EngineState, E extends AnyEvent> = {
  label: (state: S) => string;
  // Glow color of the label; falls back to the drawer style.
  color?: (state: S) => string;
  onConfirm?: MenuAction<S, E>;
};

export type MenuControls = {
  up: GamepadButton;
  down: GamepadButton;
  confirm: GamepadButton;
};

export const DEFAULT_MENU_CONTROLS: MenuControls = { up: 'dpadUp', down: 'dpadDown', confirm: 'cross' };

// A vertical list menu driven by any connected gamepad.
// Used by ListMenuSystem (input) and ListMenuDrawer (drawing), so both share one definition.
export type ListMenu<S extends EngineState, E extends AnyEvent> = {
  isOpen: (state: S) => boolean;
  cursor: (state: S) => MenuCursor;
  items: MenuItem<S, E>[];
  controls?: MenuControls;
  // Buttons that run an action no matter which item is selected (e.g. "start", "back").
  shortcuts?: Partial<Record<GamepadButton, MenuAction<S, E>>>;
};
