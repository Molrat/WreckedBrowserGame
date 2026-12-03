import { describe, it, expect } from 'vitest';
import { parseRoute } from '@/app/router/parseRoute';

describe('parseRoute', () => {
  it('reads every screen from the hash', () => {
    expect(parseRoute('')).toEqual({ kind: 'home' });
    expect(parseRoute('#/')).toEqual({ kind: 'home' });
    expect(parseRoute('#/local')).toEqual({ kind: 'local' });
    expect(parseRoute('#/online')).toEqual({ kind: 'online' });
    expect(parseRoute('#/play/void-racer')).toEqual({ kind: 'play', gameId: 'void-racer' });
  });

  it('sends anything unknown home', () => {
    expect(parseRoute('#/play')).toEqual({ kind: 'home' });
    expect(parseRoute('#/nonsense')).toEqual({ kind: 'home' });
  });
});
