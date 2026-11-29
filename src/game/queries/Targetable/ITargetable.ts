import { Identifiable } from "@/game/state/components/Identifiable";
import { Movable } from "@/game/state/components/Movable";
import { Targetable } from "@/game/state/components/Targetable";

export interface ITargetable extends Identifiable, Movable, Targetable {}
