import { ActionIntent } from "@/game/state/components/ActionIntent";

export function canFireAutomatic(intent: ActionIntent): boolean {
  return intent.fireHeld;
}
