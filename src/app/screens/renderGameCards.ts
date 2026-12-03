import type { GameEntry } from '@/app/games/GameEntry';
import { createCard } from '@/app/screens/createCard';

// One card per game, linking to `${hrefPrefix}<game id>` with the given action label.
export function renderGameCards(list: HTMLElement, games: readonly GameEntry[], hrefPrefix: string, action: string): void {
  list.replaceChildren(...games.map(game => createCard(game.title, game.description, action, `${hrefPrefix}${game.id}`, game.color)));
}
