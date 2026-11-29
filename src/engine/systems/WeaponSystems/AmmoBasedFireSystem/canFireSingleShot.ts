import { ActionIntent } from "@/engine/state/components/ActionIntent";

export function canFireSingleShot(intent: ActionIntent): boolean {
  return intent.firePressed;
}
