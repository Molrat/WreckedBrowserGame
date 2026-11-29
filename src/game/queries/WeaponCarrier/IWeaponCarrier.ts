import { Identifiable } from "@/game/state/components/Identifiable";
import { Physical } from "@/game/state/components/Physical";
import { Movable } from "@/game/state/components/Movable";
import { ActionIntent } from "@/game/state/components/ActionIntent";

export interface IWeaponCarrier extends Identifiable, Physical, Movable, ActionIntent {}
