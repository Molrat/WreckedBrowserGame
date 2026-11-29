import { Identifiable } from "@/engine/state/components/Identifiable";
import { IDamagingPhysical } from "@/engine/queries/DamagingPhysical/IDamagingPhysical";

export function isDamagingPhysical(
  e: Identifiable
): e is Identifiable & IDamagingPhysical {
  return (
    'damage' in e &&
    'ownerId' in e &&
    'impulseMagnitude' in e &&
    'shape' in e &&
    'position' in e
  );
}
