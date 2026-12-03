import type { GameEntry } from '@/app/games/GameEntry';

// One card per game, linking to its play address, plus a placeholder for games to come.
export function renderGameCards(list: HTMLElement, games: readonly GameEntry[]): void {
  list.replaceChildren(...games.map(gameCard), comingSoonCard());
}

function gameCard(game: GameEntry): HTMLElement {
  const link = document.createElement('a');
  link.className = 'card';
  link.href = `#/play/${game.id}`;
  link.dataset.nav = '';
  link.style.setProperty('--neon', game.color);
  link.append(span('name', game.title.toUpperCase()), span('desc', game.description), span('play', 'PLAY ▶'));
  return item(link);
}

function comingSoonCard(): HTMLElement {
  const card = document.createElement('div');
  card.className = 'card soon';
  card.append(span('name', 'MORE GAMES'), span('desc', 'More games are coming to Polygoniac.'));
  return item(card);
}

function span(className: string, text: string): HTMLElement {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = text;
  return element;
}

function item(child: HTMLElement): HTMLElement {
  const li = document.createElement('li');
  li.append(child);
  return li;
}
