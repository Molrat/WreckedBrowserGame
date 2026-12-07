import type { GameState } from '@/games/void-racer/state/GameState';
import type { GameEvent } from '@/games/void-racer/events/eventTypes/GameEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import { PLAYER_COLOR_PALETTE } from '@/games/void-racer/config/carAppearanceConstants';
import { VoidRacerGame } from '@/games/void-racer/game/VoidRacerGame';

// Last car standing on platforms over the void. A late joiner watches until the next round.
export const voidRacerDefinition: GameDefinition<GameState, GameEvent> = {
  id: 'void-racer',
  title: 'Void Racer',
  minPlayers: 1,
  maxPlayers: 8,   // locally, as many as the browser has controllers for
  joinPolicy: 'nextRound',
  settings: [{
    key: 'carouselEnabled',
    label: 'Carousel platforms',
    options: [{ label: 'Off', value: false }, { label: 'On', value: true }],
    defaultIndex: 0,
  }],
  seatColors: PLAYER_COLOR_PALETTE.map(([color]) => color),
  create: context => new VoidRacerGame(context),
};
