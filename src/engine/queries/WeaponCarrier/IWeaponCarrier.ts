import { Identifiable } from "@/engine/state/components/Identifiable";
import { Physical } from "@/engine/state/components/Physical";
import { Movable } from "@/engine/state/components/Movable";
import { ActionIntent } from "@/engine/state/components/ActionIntent";

export interface IWeaponCarrier extends Identifiable, Physical, Movable, ActionIntent {}
