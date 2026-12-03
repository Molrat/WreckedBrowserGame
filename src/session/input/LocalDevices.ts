import type { GamepadState } from '@/engine/state/input/GamepadState';
import type { GamepadButton } from '@/engine/state/input/gamepadButtons';
import type { IGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/IGamepadProvider';
import { justPressed } from '@/engine/state/input/gamepadButtons';

// The gamepads connected to this client, read once per frame, with last frame's state for presses.
export class LocalDevices {
  private current: GamepadState[] = [];
  private previous = new Map<string, GamepadState>();

  constructor(private readonly provider: IGamepadProvider) {}

  poll(): void {
    this.previous = new Map(this.current.map(pad => [pad.id, pad]));
    this.current = this.provider.getGamepads();
  }

  get pads(): readonly GamepadState[] {
    return this.current;
  }

  find(deviceId: string): GamepadState | undefined {
    return this.current.find(pad => pad.id === deviceId);
  }

  // A device that just appeared has no press yet: its first frame is its own previous state.
  pressed(deviceId: string, button: GamepadButton): boolean {
    const pad = this.find(deviceId);
    return !!pad && justPressed(pad, this.previous.get(deviceId) ?? pad, button);
  }

  held(deviceId: string, button: GamepadButton): boolean {
    return !!this.find(deviceId)?.[button];
  }
}
