import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Physical } from '@/engine/state/components/Physical';
import type { Damageable } from '@/engine/state/components/Damageable';
import type { HitRadius } from '@/games/hex-guard/state/components/HitRadius';
import type { HexCore } from '@/games/hex-guard/state/components/HexCore';

export interface ICore extends Identifiable, Physical, Damageable, HitRadius, HexCore {}
