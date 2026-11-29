import { Identifiable } from "@/engine/state/components/Identifiable";
import { Movable } from "@/engine/state/components/Movable";
import { Targetable } from "@/engine/state/components/Targetable";

export interface ITargetable extends Identifiable, Movable, Targetable {}
