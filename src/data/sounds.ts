import type { NameEntry } from './types';

/** Lowercase form without accents; a diaeresis or an accented « é » still separates two vowels. */
function strip(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Masculine names whose final « es » is silent, unlike « Ines » or « Moses ». */
const SILENT_ES = /(jul|charl|georg|yv|jacqu|hugu|gill)es$/;

function countPart(part: string): number {
  let word = part
    .normalize('NFC')
    .toLowerCase()
    // Hiatus marked by the spelling: « Maël », « Loïc », « Théo », « Chloé ».
    .replace(/[ëï]/g, (letter) => `.${letter}`)
    .replace(/([aeiouy])é/g, '$1.é')
    .replace(/é([aiouy])/g, 'é.$1');
  const accentedEnding = /[éèê]e?s?$/.test(word);
  word = strip(word)
    .replace(/([gq])u(?=[eiy])/g, '$1')
    .replace(/qu/g, 'q');
  if (SILENT_ES.test(word) || word === 'gorges') word = word.slice(0, -2);
  else if (!accentedEnding && !/(oe|ee)$/.test(word)) {
    // Silent final « e », kept when it is the only vowel.
    const shorter = word.replace(/e$/, '');
    if (/[aeiouy]/.test(shorter)) word = shorter;
  }
  if (accentedEnding) word = word.replace(/ee$/, 'e');
  word = word
    // « y » between vowels is a consonant (Maya), as at the start of a word (Yanis).
    .replace(/(^|[aeiou])y(?=[aeiou])/g, '$1j')
    .replace(/eau/g, 'o')
    .replace(/^jean/, 'jan')
    .replace(/geo(?=r)/g, 'jo')
    // Glides: « Lucien », « Xavier », « Daniel », but « Gabriel » and « Adrien » keep both vowels.
    .replace(/([bcdfgkptv][rl])i(?=e[nrl])/g, '$1i.')
    .replace(/i(?=e[nrl])/g, 'j')
    .replace(/oui/g, 'i')
    // Remaining pairs pronounced separately.
    .replace(/([iy])(?=[aou])/g, '$1.')
    .replace(/a(?=[eo])/g, 'a.')
    .replace(/e(?=[ao])/g, 'e.')
    .replace(/o(?=[ae])/g, 'o.')
    .replace(/u(?=[aeo])/g, 'u.');
  const groups = word.match(/[aeiouy]+/g)?.length ?? 0;
  // « -ia », « -io » at the end of a long name merge into one syllable (O-li-via).
  const merged = groups >= 4 && /[iy]\.[ao]h?$/.test(word) ? groups - 1 : groups;
  return Math.max(1, merged);
}

/** Approximate number of spoken syllables, following French reading habits. */
export function countSyllables(name: string): number {
  return name
    .split(/[-\s']+/)
    .filter(Boolean)
    .reduce((total, part) => total + countPart(part), 0);
}

export type Ending = 'a' | 'o' | 'i' | 'e' | 'el' | 'n' | 'ine';

/** Family of the final sound, or null when it belongs to none of them. */
export function endingOf(name: string): Ending | null {
  const accented = name.normalize('NFC').toLowerCase();
  if (/(é|ée)$/.test(accented)) return 'e';
  const word = strip(name);
  if (/(ine|yne|ene|enne|ane|anne)$/.test(word)) return 'ine';
  if (/(el|ell|elle|ele)$/.test(word)) return 'el';
  if (/[aeiouy]n$/.test(word)) return 'n';
  if (/(ah?)$/.test(word)) return 'a';
  if (/(o|oh|ot|eau|aud|aut|ault)$/.test(word)) return 'o';
  if (/(i|ie|y|ee)$/.test(word)) return 'i';
  return null;
}

export function isCompound(name: string): boolean {
  return /[-\s]/.test(name.trim());
}

export function hasAccent(entry: Pick<NameEntry, 'name'>): boolean {
  return entry.name.normalize('NFD') !== entry.name;
}
