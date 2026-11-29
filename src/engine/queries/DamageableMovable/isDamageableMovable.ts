import { Identifiable } from "@/engine/state/components/Identifiable";
import { IDamageableMovable } from "@/engine/queries/DamageableMovable/IDamageableMovable";

export function isDamageableMovable(
  e: Identifiable
): e is Identifiable & IDamageableMovable {
  return (
    'health' in e &&
    'shape' in e &&
    'position' in e &&
    'velocity' in e &&
    'impulses' in e
  );
}
