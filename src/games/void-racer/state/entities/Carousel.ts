import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Physical } from '@/engine/state/components/Physical';
import type { SpawnPlatformTracked } from '@/games/void-racer/state/components/SpawnPlatformTracked';
import type { Kinematic } from '@/engine/state/components/Kinematic';
import type { Solid } from '@/engine/state/components/Solid';

export type Carousel = Identifiable & Physical & SpawnPlatformTracked & Kinematic & Solid;
