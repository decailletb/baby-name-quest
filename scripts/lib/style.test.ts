import { describe, expect, it } from 'vitest';
import { styleOf } from './style.js';

/** Builds a yearly curve from [first year, last year, births per year] segments. */
function curve(...segments: Array<[number, number, number]>): Map<number, number> {
  const births = new Map<number, number>();
  for (const [from, to, count] of segments) {
    for (let year = from; year <= to; year++) births.set(year, count);
  }
  return births;
}

describe('styleOf', () => {
  it('recognises a steady name', () => {
    expect(styleOf(curve([1900, 2025, 500]), 2025)).toBe('timeless');
  });

  it('recognises a name back after a low', () => {
    expect(styleOf(curve([1900, 1940, 900], [1960, 1999, 20], [2010, 2025, 600]), 2025)).toBe(
      'comeback',
    );
  });

  it('recognises a recent name', () => {
    expect(styleOf(curve([1998, 2025, 300]), 2025)).toBe('modern');
  });

  it('recognises a name of the past', () => {
    expect(styleOf(curve([1930, 1965, 2000], [1966, 2025, 10]), 2025)).toBe('vintage');
  });

  it('stays silent without enough births', () => {
    expect(styleOf(curve([1900, 1950, 2]), 2025)).toBeUndefined();
  });
});
