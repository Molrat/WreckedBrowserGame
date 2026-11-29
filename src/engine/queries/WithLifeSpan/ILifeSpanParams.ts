import { Identifiable } from "@/engine/state/components/Identifiable";
import { WithLifeSpan } from "@/engine/state/components/WithLifeSpan";

export interface ILifeSpanParams extends Identifiable, WithLifeSpan {
  fillColor: string;
}
