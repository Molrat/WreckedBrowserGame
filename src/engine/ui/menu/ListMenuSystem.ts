import type { EngineState } from "@/engine/core/EngineState";
import type { AnyEvent } from "@/engine/core/EngineEvent";
import type { EventBus } from "@/engine/core/EventBus";
import type { ISystem } from "@/engine/core/ISystem";
import { justPressed, type GamepadButton } from "@/engine/state/input/gamepadButtons";
import { DEFAULT_MENU_CONTROLS, type ListMenu, type MenuAction } from "@/engine/ui/menu/ListMenu";

// Moves the cursor, confirms items and runs shortcuts for a ListMenu.
export class ListMenuSystem<S extends EngineState, E extends AnyEvent> implements ISystem<S, E> {
  private wasOpen = false;

  constructor(private readonly menu: ListMenu<S, E>) {}

  update(state: S, eventBus: EventBus<E>, _dt: number): void {
    if (!this.menu.isOpen(state)) {
      this.wasOpen = false;
      return;
    }
    // Ignore the frame the menu opens, so the press that opened it doesn't also act in it.
    if (!this.wasOpen) {
      this.wasOpen = true;
      return;
    }

    const { gamePads, previousGamepads } = state.input;
    if (gamePads.length !== previousGamepads.length) return;

    const controls = this.menu.controls ?? DEFAULT_MENU_CONTROLS;
    const items = this.menu.items;
    const shortcuts = Object.entries(this.menu.shortcuts ?? {}) as [GamepadButton, MenuAction<S, E>][];

    for (let i = 0; i < gamePads.length; i++) {
      // An action may have closed the menu; stop so a second pad can't act on a closed menu.
      if (!this.menu.isOpen(state)) return;
      const pad = gamePads[i];
      const prev = previousGamepads[i];
      if (!prev) continue;

      if (items.length > 0) {
        const cursor = this.menu.cursor(state);
        if (justPressed(pad, prev, controls.up)) cursor.selectedIndex = wrap(cursor.selectedIndex - 1, items.length);
        if (justPressed(pad, prev, controls.down)) cursor.selectedIndex = wrap(cursor.selectedIndex + 1, items.length);
        if (justPressed(pad, prev, controls.confirm)) items[cursor.selectedIndex]?.onConfirm?.(state, eventBus);
      }

      for (const [button, action] of shortcuts) {
        if (justPressed(pad, prev, button)) action(state, eventBus);
      }
    }
  }
}

function wrap(index: number, count: number): number {
  return ((index % count) + count) % count;
}
