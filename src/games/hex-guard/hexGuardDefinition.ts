import type { GameState } from '@/games/hex-guard/state/GameState';
import type { GameEvent } from '@/games/hex-guard/events/eventTypes/GameEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import { SEAT_COLORS } from '@/games/hex-guard/config/seatColors';
import { HexGuardGame } from '@/games/hex-guard/game/HexGuardGame';

// Co-op: defend the hexagon core against waves of polygons. A late joiner gets a ship at once.
export const hexGuardDefinition: GameDefinition<GameState, GameEvent> = {
  id: 'hex-guard',
  title: 'Hex Guard',
  minPlayers: 1,
  maxPlayers: 4,
  joinPolicy: 'immediate',
  settings: [{
    key: 'difficulty',
    label: 'Difficulty',
    options: [
      { label: 'Easy', value: 'easy' },
      { label: 'Normal', value: 'normal' },
      { label: 'Hard', value: 'hard' },
    ],
    defaultIndex: 1,
  }],
  seatColors: SEAT_COLORS,
  create: context => new HexGuardGame(context),
};
