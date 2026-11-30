import type { ICarousel } from '@/games/void-racer/queries/Carousel/ICarousel';

export function isCarousel(e: unknown): e is ICarousel {
  return (
    typeof e === 'object' &&
    e !== null &&
    'id' in e &&
    'kinematic' in e &&
    'spawnPlatformIndex' in e &&
    'shape' in e &&
    'position' in e
  );
}
