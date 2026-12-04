// The top-level fields of one entity that changed since the previous snapshot. unset: fields it no longer has.
export type EntityPatch = {
  id: string;
  set: Record<string, unknown>;
  unset?: string[];
};
