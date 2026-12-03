import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Physical } from '@/engine/state/components/Physical';
import type { Movable } from '@/engine/state/components/Movable';
import type { Damageable } from '@/engine/state/components/Damageable';
import type { HitRadius } from '@/games/hex-guard/state/components/HitRadius';
import type { Seeker } from '@/games/hex-guard/state/components/Seeker';

export interface IEnemy extends Identifiable, Physical, Movable, Damageable, HitRadius, Seeker {}
