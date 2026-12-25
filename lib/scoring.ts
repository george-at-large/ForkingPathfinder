export type Outcome = { value: 0 | 1 | "void"; source: string };
export type Entry = { alias: string; answers: number[] };
// Keys are one-based question numbers. Add an evidence URL for each decision.
export const outcomes: Record<number, Outcome> = {};
export const models: Entry[] = []; // Add frozen model submissions only after closing.

export function score(a: number[], results = outcomes) {
  const pairs = a.flatMap((p, i) => {
    const y = results[i + 1]?.value;
    return typeof y === "number" ? [{ p: p / 100, y }] : [];
  });
  const n = pairs.length;
  const brier = n ? pairs.reduce((s, x) => s + (x.p - x.y) ** 2, 0) / n : null;
  const bins = Array.from({ length: 5 }, (_, i) => {
    const set = pairs.filter((x) => Math.min(4, Math.floor(x.p * 5)) === i);
    return {
      count: set.length,
      forecast: set.reduce((s, x) => s + x.p, 0) / (set.length || 1),
      actual: set.reduce((s, x) => s + x.y, 0) / (set.length || 1),
    };
  });
  return {
    n,
    brier,
    index: brier === null ? null : 100 * (1 - Math.sqrt(brier)),
    bins,
  };
}
export function median(entries: Entry[]) {
  if (!entries.length) return [];
  return entries[0].answers.map((_, i) => {
    const v = entries.map((e) => e.answers[i]).sort((a, b) => a - b);
    return (
      (v[Math.floor(v.length / 2)] + v[Math.floor((v.length - 1) / 2)]) / 2
    );
  });
}
export function valid(a: unknown, count: number) {
  return (
    Array.isArray(a) &&
    a.length === count &&
    a.every((x) => Number.isInteger(x) && x >= 0 && x <= 100)
  );
}
