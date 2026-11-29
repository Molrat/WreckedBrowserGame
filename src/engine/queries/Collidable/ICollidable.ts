import { Identifiable } from "@/engine/state/components/Identifiable";
import { Physical } from "@/engine/state/components/Physical";
import { Solid } from "@/engine/state/components/Solid";

// Any solid body. Whether it can be pushed depends on its other components:
// Movable → dynamic, Kinematic → moves but cannot be pushed, neither → static.
export interface ICollidable extends Identifiable, Physical, Solid {}
