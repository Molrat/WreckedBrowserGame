import { Damageable } from "@/engine/state/components/Damageable";

export function isDamageable<T extends object>(e: T): e is T & Damageable {
  return 'health' in e && 'maxHealth' in e;
}
