// The smallest whole number, from `start` up, that is not in `taken`.
export function lowestFree(taken: number[], start: number): number {
  let candidate = start;
  while (taken.includes(candidate)) candidate += 1;
  return candidate;
}
