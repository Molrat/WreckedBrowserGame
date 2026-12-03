import type { EngineLocalState } from '@/engine/core/EngineLocalState';

// The state fields that belong to one client and are never sent to others (see EngineLocalState).
export const LOCAL_STATE_KEYS: readonly (keyof EngineLocalState)[] = ['input', 'camera', 'aspectRatio'];
