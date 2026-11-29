import type { Movable } from '@/engine/state/components/Movable';
import type { Physical } from '@/engine/state/components/Physical';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Damaging } from '@/engine/state/components/Damaging';
import { Damageable } from '@/engine/state/components/Damageable';
import { WithLifeSpan } from '@/engine/state/components/WithLifeSpan';
import { HeatSeeking } from '@/engine/state/components/HeatSeeking';

export type Projectile = Identifiable & Physical & Movable & Damaging & Damageable & WithLifeSpan & HeatSeeking;