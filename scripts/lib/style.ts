import type { NameStyle } from './types.js';

/** Below this number of French births, the curve of a name says nothing about its style. */
const MIN_BIRTHS = 300;
/** Names mostly given since this year are « modern ». */
const MODERN_FROM = 1990;
const MODERN_SHARE = 0.85;
/** Periods compared with each other; the last one is « today ». */
const PERIODS: ReadonlyArray<readonly [number, number]> = [
  [1900, 1919],
  [1920, 1939],
  [1940, 1959],
  [1960, 1979],
  [1980, 1999],
  [2000, 2014],
];
const CURRENT_YEARS = 5;
/** A timeless name never falls below this share of its best period. */
const TIMELESS_FLOOR = 0.12;
/** A comeback was popular before 1960, faded, then grew at least this much from its low. */
const COMEBACK_GROWTH = 3;
const VINTAGE_SHARE = 0.1;

function yearlyAverage(births: ReadonlyMap<number, number>, from: number, to: number): number {
  let total = 0;
  for (let year = from; year <= to; year++) total += births.get(year) ?? 0;
  return total / (to - from + 1);
}

/** Classifies the birth curve of a name (French births per year), or undefined when unclear. */
export function styleOf(
  births: ReadonlyMap<number, number>,
  lastYear: number,
): NameStyle | undefined {
  let total = 0;
  let modern = 0;
  for (const [year, count] of births) {
    total += count;
    if (year >= MODERN_FROM) modern += count;
  }
  if (total < MIN_BIRTHS) return undefined;
  if (modern / total >= MODERN_SHARE) return 'modern';

  const past = PERIODS.map(([from, to]) => yearlyAverage(births, from, to));
  const current = yearlyAverage(births, lastYear - CURRENT_YEARS + 1, lastYear);
  const best = Math.max(...past, current);

  const oldPeak = Math.max(past[0], past[1], past[2]);
  const low = Math.min(past[3], past[4]);
  const recentPeak = Math.max(past[4], past[5]);
  if (
    oldPeak >= 2 * low &&
    current >= COMEBACK_GROWTH * low &&
    current >= 0.15 * oldPeak &&
    // Not already on its way down again.
    current >= 0.5 * recentPeak
  ) {
    return 'comeback';
  }
  if (Math.min(...past, current) >= TIMELESS_FLOOR * best) return 'timeless';
  if (current <= VINTAGE_SHARE * best) return 'vintage';
  return undefined;
}
