import { Identifiable } from "@/engine/state/components/Identifiable";
import { IMountablePhysical } from "@/engine/queries/MountablePhysical/IMountablePhysical";

export function isMountablePhysical(
  e: Identifiable
): e is Identifiable & IMountablePhysical {
  return (
    'mountedOnId' in e &&
    'relativePosition' in e &&
    'shape' in e &&
    'position' in e
  );
}
