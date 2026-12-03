// The screens of the site, addressed by the part of the URL after '#'.
export type Route =
  | { kind: 'home' }
  | { kind: 'local' }
  | { kind: 'online' }
  | { kind: 'play'; gameId: string }
  | { kind: 'host'; gameId: string }
  | { kind: 'join'; gameId: string; code: string };
