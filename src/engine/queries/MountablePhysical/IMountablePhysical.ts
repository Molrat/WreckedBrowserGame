import { Physical } from "@/engine/state/components/Physical";
import { Mountable } from "@/engine/state/components/Mountable";

export interface IMountablePhysical extends Physical, Mountable {}
