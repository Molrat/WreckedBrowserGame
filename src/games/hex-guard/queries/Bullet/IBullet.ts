import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Physical } from '@/engine/state/components/Physical';
import type { Movable } from '@/engine/state/components/Movable';
import type { WithLifeSpan } from '@/engine/state/components/WithLifeSpan';
import type { HitRadius } from '@/games/hex-guard/state/components/HitRadius';
import type { Shot } from '@/games/hex-guard/state/components/Shot';

export interface IBullet extends Identifiable, Physical, Movable, WithLifeSpan, HitRadius, Shot {}
