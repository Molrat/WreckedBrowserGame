import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Physical } from '@/engine/state/components/Physical';
import type { Movable } from '@/engine/state/components/Movable';
import type { Controllable } from '@/engine/state/components/Controllable';
import type { HitRadius } from '@/games/hex-guard/state/components/HitRadius';
import type { Gun } from '@/games/hex-guard/state/components/Gun';
import type { KillCounter } from '@/games/hex-guard/state/components/KillCounter';
import type { ResultsAcknowledgement } from '@/games/hex-guard/state/components/ResultsAcknowledgement';

export interface IShip extends Identifiable, Physical, Movable, Controllable, HitRadius, Gun, KillCounter, ResultsAcknowledgement {}
