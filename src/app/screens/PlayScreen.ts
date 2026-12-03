import type { GameEntry } from '@/app/games/GameEntry';
import type { LocalSessionHandle } from '@/session/runtime/LocalSessionHandle';
import type { IGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/IGamepadProvider';
import { CameraRenderAPI } from '@/engine/deviceOutput/graphics/common/CameraRenderAPI';
import { ScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/ScreenRenderAPI';

// The full-window game canvas and the session running on it. One game at a time.
export class PlayScreen {
  private session: LocalSessionHandle | null = null;
  private startCount = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gamepads: IGamepadProvider,
    private readonly exitToHome: () => void,
  ) {
    window.addEventListener('resize', () => this.resize());
  }

  async start(game: GameEntry): Promise<void> {
    this.stop();
    const start = ++this.startCount;
    this.canvas.hidden = false;
    this.resize();
    const ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D;
    const session = await game.start({
      cameraDraw: new CameraRenderAPI(ctx),
      screenDraw: new ScreenRenderAPI(ctx),
      gamepads: this.gamepads,
      exitToHome: this.exitToHome,
    });
    // The player may have left before the game finished loading.
    if (start === this.startCount) this.session = session;
    else session.stop();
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
