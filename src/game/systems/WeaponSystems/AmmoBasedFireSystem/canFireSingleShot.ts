import { ActionIntent } from "@/game/state/components/ActionIntent";

export function canFireSingleShot(intent: ActionIntent): boolean {
  return intent.firePressed;
}
