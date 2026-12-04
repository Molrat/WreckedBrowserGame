// What changed in a record since it was last sent, compared field by field through each field's JSON.
// sent: the JSON of every field as last sent; returns the changed fields, the gone ones, and the new JSON.
export function diffFields(record: Record<string, unknown>, sent: Map<string, string> | undefined) {
  const json = new Map<string, string>();
  const set: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    const text = JSON.stringify(value);
    json.set(key, text);
    if (sent?.get(key) !== text) set[key] = value;
  }
  const unset = sent ? [...sent.keys()].filter(key => !json.has(key)) : [];
  return { set, unset, json };
}
