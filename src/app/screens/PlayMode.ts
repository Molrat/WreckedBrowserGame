// How a game is played: on this screen only, hosting an online room, or joining one.
export type PlayMode = { kind: 'local' } | { kind: 'host' } | { kind: 'join'; code: string };
