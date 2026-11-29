import { ActionIntent } from "@/engine/state/components/ActionIntent";

export function canFireAutomatic(intent: ActionIntent): boolean {
  return intent.fireHeld;
}
