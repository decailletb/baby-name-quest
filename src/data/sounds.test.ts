import { describe, expect, it } from 'vitest';
import { countSyllables, endingOf, hasAccent, isCompound } from './sounds';

describe('countSyllables', () => {
  it.each([
    [
      1,
      ['Jean', 'Jules', 'Charles', 'Louis', 'Louise', 'Paul', 'Claire', 'Georges', 'Luc', 'Rose'],
    ],
    [2, ['Léo', 'Noah', 'Emma', 'Maël', 'Loïc', 'Chloé', 'Zoé', 'Marie', 'Guillaume', 'Lucien']],
    [2, ['Milan', 'Arthur', 'Maya', 'Camille', 'Théo', 'Xavier', 'Inès', 'Ines', 'Liam', 'Yanis']],
    [3, ['Gabriel', 'Raphaël', 'Olivia', 'Adrien', 'Samuel', 'Mélanie', 'Olivier', 'Matteo']],
    [4, ['Elisabetta', 'Maximiliano']],
  ])('counts %i', (expected, names) => {
    for (const name of names) {
      // The longest names are only sorted into « 4 et plus ».
      expect([name, Math.min(4, countSyllables(name))]).toEqual([name, expected]);
    }
  });

  it('adds up the parts of a compound name', () => {
    expect(countSyllables('Jean-Paul')).toBe(2);
    expect(countSyllables('Marie-Louise')).toBe(3);
  });
});

describe('endingOf', () => {
  it.each([
    ['Emma', 'a'],
    ['Noah', 'a'],
    ['Hugo', 'o'],
    ['Margot', 'o'],
    ['Sophie', 'i'],
    ['Henry', 'i'],
    ['Chloé', 'e'],
    ['Gabriel', 'el'],
    ['Gabrielle', 'el'],
    ['Milan', 'n'],
    ['Capucine', 'ine'],
    ['Arthur', null],
  ])('%s → %s', (name, expected) => {
    expect(endingOf(name)).toBe(expected);
  });
});

describe('spelling helpers', () => {
  it('spots compound and accented names', () => {
    expect(isCompound('Jean-Paul')).toBe(true);
    expect(isCompound('Jean')).toBe(false);
    expect(hasAccent({ name: 'Zoé' })).toBe(true);
    expect(hasAccent({ name: 'Emma' })).toBe(false);
  });
});
