import { CameraRenderAPI } from '@/engine/deviceOutput/graphics/common/CameraRenderAPI';
import { ScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/ScreenRenderAPI';
import { CombinedGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/CombinedGamepadProvider';
import { WebHIDGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/WebHIDGamepadProvider/WebHIDGamepadProvider';
import { BrowserGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/BrowserGamepadProvider';
import { startLocalSession } from '@/session/runtime/startLocalSession';
import { voidRacerDefinition } from '@/games/void-racer/voidRacerDefinition';

// The page's composition root: a full-window canvas and a local session of Void Racer.
const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

function resizeCanvasToViewport(): void {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvasToViewport();
window.addEventListener('resize', resizeCanvasToViewport);

startLocalSession(voidRacerDefinition, {
  cameraDraw: new CameraRenderAPI(ctx),
  screenDraw: new ScreenRenderAPI(ctx),
  // WebHID first (up to 8 PlayStation controllers, work in progress), the browser Gamepad API as fallback.
  gamepads: new CombinedGamepadProvider([new WebHIDGamepadProvider(), new BrowserGamepadProvider()]),
  exitToHome: () => { window.location.href = '/'; },
});
