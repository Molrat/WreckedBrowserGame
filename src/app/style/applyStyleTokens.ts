import { SESSION_STYLE } from '@/session/ui/sessionStyle';

// Makes the session's colours available to the page's CSS, so the DOM menus and the canvas screens
// share one palette: var(--accent), var(--accent-alt), …
export function applyStyleTokens(root: HTMLElement): void {
  const tokens: Record<string, string> = {
    '--background': SESSION_STYLE.background,
    '--text': SESSION_STYLE.text,
    '--quiet': SESSION_STYLE.quiet,
    '--accent': SESSION_STYLE.accent,
    '--accent-alt': SESSION_STYLE.accentAlt,
    '--good': SESSION_STYLE.good,
    '--warn': SESSION_STYLE.warn,
    '--panel': SESSION_STYLE.panel,
  };
  for (const [name, value] of Object.entries(tokens)) root.style.setProperty(name, value);
}
