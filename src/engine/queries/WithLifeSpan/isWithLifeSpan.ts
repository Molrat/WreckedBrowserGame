import { Identifiable } from "@/engine/state/components/Identifiable";
import { ILifeSpanParams } from "@/engine/queries/WithLifeSpan/ILifeSpanParams";

export function isWithLifeSpan(
  e: Identifiable
): e is Identifiable & ILifeSpanParams {
  return (
    'lifetime' in e &&
    'maxLifetime' in e &&
    'fillColor' in e
  );
}
