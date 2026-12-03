// A one-line message above the menus, e.g. why an online game ended.
export class Notice {
  constructor(private readonly element: HTMLElement) {}

  show(message: string): void {
    this.element.textContent = message;
    this.element.hidden = false;
  }

  clear(): void {
    this.element.hidden = true;
  }
}
