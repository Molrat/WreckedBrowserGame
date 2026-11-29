import { IMountablePhysical } from "@/engine/queries/MountablePhysical/IMountablePhysical";
import { WithAmmo } from "@/engine/state/components/WithAmmo";

export interface IWeapon extends IMountablePhysical, WithAmmo {}
