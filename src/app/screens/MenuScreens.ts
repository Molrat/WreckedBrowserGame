// The DOM menus: one <section data-screen="…"> per screen inside #menus. Shows one, hides the rest.
export class MenuScreens {
  constructor(private readonly root: HTMLElement) {}

  show(screen: 'home' | 'local' | 'online'): void {
    this.root.hidden = false;
    for (const section of this.root.querySelectorAll<HTMLElement>('[data-screen]')) {
      section.hidden = section.dataset.screen !== screen;
    }
    this.root.querySelector<HTMLElement>(`[data-screen="${screen}"] [data-nav]`)?.focus();
  }

  hide(): void {
    this.root.hidden = true;
  }
}
