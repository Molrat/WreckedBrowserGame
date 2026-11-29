import { Identifiable } from "@/game/state/components/Identifiable";
import { Physical } from "@/game/state/components/Physical";
import { Mountable } from "@/game/state/components/Mountable";
import { WithAmmo } from "@/game/state/components/WithAmmo";
import { Movable } from "@/game/state/components/Movable";

export type Weapon = Identifiable & Physical & Movable & Mountable & WithAmmo;
