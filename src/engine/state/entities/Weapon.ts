import { Identifiable } from "@/engine/state/components/Identifiable";
import { Physical } from "@/engine/state/components/Physical";
import { Mountable } from "@/engine/state/components/Mountable";
import { WithAmmo } from "@/engine/state/components/WithAmmo";
import { Movable } from "@/engine/state/components/Movable";

export type Weapon = Identifiable & Physical & Movable & Mountable & WithAmmo;
