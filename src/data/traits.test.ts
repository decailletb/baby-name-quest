import { describe, expect, it } from 'vitest';
import {
  EMPTY_TRAITS,
  countTraits,
  isMoreSwiss,
  matchesTraits,
  sanitizeTraits,
  toggleTrait,
} from './traits';
import type { NameEntry } from './types';

const make = (name: string, partial: Partial<NameEntry> = {}): NameEntry => ({
  id: name.toLowerCase(),
  name,
  gender: 'm',
  countFR: 1000,
  countCH: 100,
  recentFR: 100,
  recentCH: 5,
  popularityRank: 500,
  trend: 'stable',
  firstLetter: name[0],
  length: name.length,
  ...partial,
});

const gabriel = make('Gabriel', {
  traditions: ['christian', 'jewish', 'muslim'],
  themes: ['strength', 'divine'],
  style: 'timeless',
  international: true,
});
const milan = make('Milan', { traditions: ['none'], themes: ['love'], trend: 'up' });
const rare = make('Zorblax');

describe('matchesTraits', () => {
  it('keeps everything without a selection', () => {
    expect([gabriel, milan, rare].every((entry) => matchesTraits(entry, EMPTY_TRAITS))).toBe(true);
  });

  it('matches any of the traditions of a name, and leaves out unknown ones', () => {
    const traits = { ...EMPTY_TRAITS, traditions: ['muslim', 'hindu'] };
    expect(matchesTraits(gabriel, traits)).toBe(true);
    expect(matchesTraits(milan, traits)).toBe(false);
    expect(matchesTraits(rare, { ...EMPTY_TRAITS, traditions: ['none'] })).toBe(false);
  });

  it('combines groups, and requires every « reach » option', () => {
    expect(
      matchesTraits(gabriel, { ...EMPTY_TRAITS, themes: ['strength'], syllables: ['3'] }),
    ).toBe(true);
    expect(
      matchesTraits(gabriel, { ...EMPTY_TRAITS, themes: ['strength'], syllables: ['2'] }),
    ).toBe(false);
    expect(matchesTraits(milan, { ...EMPTY_TRAITS, reach: ['plain'] })).toBe(true);
    expect(matchesTraits(milan, { ...EMPTY_TRAITS, reach: ['plain', 'international'] })).toBe(
      false,
    );
  });

  it('treats a rising name as « en vogue » on top of its style', () => {
    expect(matchesTraits(milan, { ...EMPTY_TRAITS, styles: ['trending'] })).toBe(true);
    expect(matchesTraits(gabriel, { ...EMPTY_TRAITS, styles: ['trending', 'timeless'] })).toBe(
      true,
    );
  });
});

describe('isMoreSwiss', () => {
  it('compares births relative to the size of each country', () => {
    expect(isMoreSwiss({ recentFR: 100, recentCH: 40 })).toBe(true);
    expect(isMoreSwiss({ recentFR: 1000, recentCH: 40 })).toBe(false);
    expect(isMoreSwiss({ recentFR: 0, recentCH: 3 })).toBe(false);
  });
});

describe('selection helpers', () => {
  it('toggles and counts groups', () => {
    const once = toggleTrait(EMPTY_TRAITS, 'themes', 'peace');
    expect(once.themes).toEqual(['peace']);
    const twice = toggleTrait(once, 'themes', 'joy');
    expect(twice.themes).toEqual(['peace', 'joy']);
    expect(countTraits(twice)).toBe(1);
    expect(toggleTrait(once, 'themes', 'peace')).toEqual(EMPTY_TRAITS);
  });

  it('sanitizes stored values', () => {
    expect(sanitizeTraits(undefined)).toEqual(EMPTY_TRAITS);
    expect(sanitizeTraits({ themes: ['peace', 'nope', 3], reach: 'swiss' })).toEqual({
      ...EMPTY_TRAITS,
      themes: ['peace'],
    });
  });
});
