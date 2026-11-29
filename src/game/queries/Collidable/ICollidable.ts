import { Identifiable } from "@/game/state/components/Identifiable";
import { Physical } from "@/game/state/components/Physical";
import { Movable } from "@/game/state/components/Movable";
import { Solid } from "@/game/state/components/Solid";

export interface ICollidable extends Identifiable, Physical, Movable, Solid {}
