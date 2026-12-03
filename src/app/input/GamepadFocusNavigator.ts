import type { IGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/IGamepadProvider';
import type { GamepadState } from '@/engine/state/input/GamepadState';
import { justPressed } from '@/engine/state/input/gamepadButtons';

// Lets a controller drive the DOM menus: the d-pad moves focus between [data-nav] elements,
// ✕/A clicks the focused one, ○/B goes back.
export class GamepadFocusNavigator {
  private previous = new Map<string, GamepadState>();
  private frame = 0;

  constructor(private readonly gamepads: IGamepadProvider, private readonly back: () => void) {}

  start(): void {
    if (!this.frame) this.frame = requestAnimationFrame(() => this.tick());
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tick(): void {
    const pads = this.gamepads.getGamepads();
    for (const pad of pads) {
      const prev = this.previous.get(pad.id) ?? pad;
      if (justPressed(pad, prev, 'dpadDown') || justPressed(pad, prev, 'dpadRight')) this.moveFocus(1);
      if (justPressed(pad, prev, 'dpadUp') || justPressed(pad, prev, 'dpadLeft')) this.moveFocus(-1);
      if (justPressed(pad, prev, 'cross')) (document.activeElement as HTMLElement | null)?.click();
      if (justPressed(pad, prev, 'circle')) this.back();
    }
    this.previous = new Map(pads.map(pad => [pad.id, pad]));
    this.frame = requestAnimationFrame(() => this.tick());
  }

  private moveFocus(step: number): void {
    const items = [...document.querySelectorAll<HTMLElement>('[data-nav]')].filter(el => el.offsetParent !== null);
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = index === -1 ? 0 : (index + step + items.length) % items.length;
    items[next].focus();
  }
}
