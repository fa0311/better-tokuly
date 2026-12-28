/** Up to `count` days spread evenly over a month, first and last included: what stands for it in small. */
export function spreadDays<T extends { date: string }>(days: readonly T[], count: number): T[] {
  const ordered = [...days].sort((left, right) => left.date.localeCompare(right.date));
  if (ordered.length <= count) return ordered;
  return Array.from(
    { length: count },
    (_, index) => ordered[Math.round((index * (ordered.length - 1)) / (count - 1))] as T,
  );
}
