import type { Route } from '@/app/router/Route';
import { applyStyleTokens } from '@/app/style/applyStyleTokens';
import { NeonBackground } from '@/app/background/NeonBackground';
import { HomeMusic } from '@/app/music/HomeMusic';
import { MenuScreens } from '@/app/screens/MenuScreens';
import { PlayScreen } from '@/app/screens/PlayScreen';
import { OnlineScreen } from '@/app/screens/OnlineScreen';
import { Notice } from '@/app/screens/Notice';
import { renderGameCards } from '@/app/screens/renderGameCards';
import { bindNickname } from '@/app/screens/bindNickname';
import { GamepadFocusNavigator } from '@/app/input/GamepadFocusNavigator';
import { GAME_REGISTRY } from '@/app/games/gameRegistry';
import { startRouter } from '@/app/router/startRouter';
import { routeToPlay } from '@/app/router/routeToPlay';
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
const notice = new Notice(element('notice'));
let back = '#/';
const play = new PlayScreen(element<HTMLCanvasElement>('game'), gamepads, message => {
  if (message) notice.show(message);
  window.location.hash = back;
});
const online = new OnlineScreen({
  rooms: element('room-list'), status: element('online-status'), host: element('host-games'),
  code: element<HTMLInputElement>('room-code'), join: element('join-code'),
}, GAME_REGISTRY);
const focus = new GamepadFocusNavigator(gamepads, () => { window.location.hash = '#/'; });
renderGameCards(element('local-games'), GAME_REGISTRY, '#/play/', 'PLAY ▶');
bindNickname(element<HTMLInputElement>('nickname'));

function showRoute(route: Route): void {
  const toPlay = routeToPlay(route);
  online.hide();
  if (toPlay) {
    const game = GAME_REGISTRY.find(g => g.id === toPlay.gameId);
    if (!game) { window.location.hash = '#/'; return; }
    back = toPlay.back;
    notice.clear();
    menus.hide();
    background.stop();
    music.pause();
    focus.stop();
    play.start(game, toPlay.mode).catch((error: Error) => play.fail(error.message));
    return;
  }
  play.stop();
  menus.show(route.kind === 'online' ? 'online' : route.kind === 'local' ? 'local' : 'home');
  if (route.kind === 'online') online.show();
  background.start();
  music.play();
  focus.start();
}

startRouter(showRoute);
