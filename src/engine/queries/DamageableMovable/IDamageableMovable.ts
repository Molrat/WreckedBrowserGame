import { Damageable } from "@/engine/state/components/Damageable";
import { Physical } from "@/engine/state/components/Physical";
import { Movable } from "@/engine/state/components/Movable";
import { Identifiable } from "@/engine/state/components/Identifiable";

export interface IDamageableMovable
  extends Identifiable, Damageable, Physical, Movable {}
