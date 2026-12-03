import type { Route } from '@/app/router/Route';
import { applyStyleTokens } from '@/app/style/applyStyleTokens';
import { NeonBackground } from '@/app/background/NeonBackground';
import { HomeMusic } from '@/app/music/HomeMusic';
import { MenuScreens } from '@/app/screens/MenuScreens';
import { PlayScreen } from '@/app/screens/PlayScreen';
import { renderGameCards } from '@/app/screens/renderGameCards';
import { bindNickname } from '@/app/screens/bindNickname';
import { GamepadFocusNavigator } from '@/app/input/GamepadFocusNavigator';
import { GAME_REGISTRY } from '@/app/games/gameRegistry';
import { startRouter } from '@/app/router/startRouter';
import { CombinedGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/CombinedGamepadProvider';
import { WebHIDGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/WebHIDGamepadProvider/WebHIDGamepadProvider';
import { BrowserGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/BrowserGamepadProvider';

// The site's composition root: the menus, and one game at a time on the game canvas, in one page.
const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

applyStyleTokens(document.documentElement);
// WebHID first (up to 8 PlayStation controllers, work in progress), the browser Gamepad API as fallback.
const gamepads = new CombinedGamepadProvider([new WebHIDGamepadProvider(), new BrowserGamepadProvider()]);
const background = new NeonBackground(element<HTMLCanvasElement>('bg'));
const music = new HomeMusic();
const menus = new MenuScreens(element('menus'));
const play = new PlayScreen(element<HTMLCanvasElement>('game'), gamepads, () => { window.location.hash = '#/'; });
const focus = new GamepadFocusNavigator(gamepads, () => { window.location.hash = '#/'; });
renderGameCards(element('local-games'), GAME_REGISTRY);
bindNickname(element<HTMLInputElement>('nickname'));

function showRoute(route: Route): void {
  if (route.kind === 'play') {
    const game = GAME_REGISTRY.find(g => g.id === route.gameId);
    if (!game) { window.location.hash = '#/local'; return; }
    menus.hide();
    background.stop();
    music.pause();
    focus.stop();
    void play.start(game);
    return;
  }
  play.stop();
  menus.show(route.kind);
  background.start();
  music.play();
  focus.start();
}

startRouter(showRoute);
