import type { Identifiable } from '../components/Identifiable';
import type { Physical } from '../components/Physical';
import type { SpawnPlatformTracked } from '../components/SpawnPlatformTracked';
import type { Kinematic } from '../components/Kinematic';
import type { Solid } from '../components/Solid';

export type Carousel = Identifiable & Physical & SpawnPlatformTracked & Kinematic & Solid;
