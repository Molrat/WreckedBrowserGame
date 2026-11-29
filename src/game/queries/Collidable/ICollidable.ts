import { Identifiable } from "@/game/state/components/Identifiable";
import { Physical } from "@/game/state/components/Physical";
import { Solid } from "@/game/state/components/Solid";

// Any solid body. Whether it can be pushed depends on its other components:
// Movable → dynamic, Kinematic → moves but cannot be pushed, neither → static.
export interface ICollidable extends Identifiable, Physical, Solid {}
