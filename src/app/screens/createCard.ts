// A neon card linking somewhere, inside a list item. Text is set as text, never as HTML.
export function createCard(title: string, description: string, action: string, href: string, color: string): HTMLElement {
  const link = document.createElement('a');
  link.className = 'card';
  link.href = href;
  link.dataset.nav = '';
  link.style.setProperty('--neon', color);
  link.append(span('name', title.toUpperCase()), span('desc', description), span('play', action));
  const item = document.createElement('li');
  item.append(link);
  return item;
}

function span(className: string, text: string): HTMLElement {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = text;
  return element;
}
