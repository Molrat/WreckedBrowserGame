import { Projectile } from "@/engine/state/entities/Projectile";

type FireResult = {
    projectile: Projectile;
    recoil: number;
};

export type { FireResult };
