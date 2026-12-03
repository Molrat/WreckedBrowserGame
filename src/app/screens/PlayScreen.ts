import type { GameEntry } from '@/app/games/GameEntry';
import type { PlayMode } from '@/app/screens/PlayMode';
import type { LocalSessionHandle } from '@/session/runtime/LocalSessionHandle';
import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import type { IGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/IGamepadProvider';
import { CameraRenderAPI } from '@/engine/deviceOutput/graphics/common/CameraRenderAPI';
import { ScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/ScreenRenderAPI';
import { onlineOptions } from '@/app/online/onlineOptions';

// The full-window game canvas and the session running on it. One game at a time.
export class PlayScreen {
  private session: LocalSessionHandle | null = null;
  private startCount = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gamepads: IGamepadProvider,
    private readonly exit: (message?: string) => void,
  ) {
    window.addEventListener('resize', () => this.resize());
  }

  // Rejects when an online game can't start (no server, no such room).
  async start(game: GameEntry, mode: PlayMode): Promise<void> {
    this.stop();
    const start = ++this.startCount;
    this.canvas.hidden = false;
    this.resize();
    const ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D;
    const options: LocalSessionOptions = {
      cameraDraw: new CameraRenderAPI(ctx), screenDraw: new ScreenRenderAPI(ctx), gamepads: this.gamepads,
      exitToHome: message => { if (start === this.startCount) this.exit(message); },
    };
    const starter = await game.load();
    const session = mode.kind === 'local' ? starter.local(options)
      : mode.kind === 'host' ? await starter.host(options, onlineOptions())
      : await starter.join(options, onlineOptions(), mode.code);
    // The player may have left before the game finished loading.
    if (start === this.startCount) this.session = session;
    else session.stop();
  }

  // Starting failed: close the canvas and tell the player why.
  fail(message: string): void {
    this.stop();
    this.exit(message);
  }

  stop(): void {
    this.startCount += 1;
    this.session?.stop();
    this.session = null;
    this.canvas.hidden = true;
  }

  private resize(): void {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
}
