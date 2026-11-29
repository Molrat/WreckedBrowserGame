import { Physical } from "@/engine/state/components/Physical";
import { Damaging } from "@/engine/state/components/Damaging";
import { Movable } from "@/engine/state/components/Movable";

export interface IDamagingPhysical extends Physical, Damaging, Movable {}
