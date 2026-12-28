import { countSyllables, endingOf, hasAccent, isCompound } from './sounds';
import type { NameEntry, NameStyle, Theme, Tradition } from './types';

export const TRADITION_LABELS: Record<Tradition, string> = {
  christian: 'Chrétienne',
  jewish: 'Juive',
  muslim: 'Musulmane',
  hindu: 'Hindoue ou bouddhiste',
  mythology: 'Mythologie',
  none: 'Sans lien religieux connu',
};

export const THEME_LABELS: Record<Theme, string> = {
  nature: 'Nature',
  light: 'Lumière',
  strength: 'Force',
  love: 'Amour',
  wisdom: 'Sagesse',
  peace: 'Paix',
  divine: 'Divin',
  joy: 'Joie',
  nobility: 'Noblesse',
  beauty: 'Beauté',
};

export const STYLE_LABELS: Record<NameStyle, string> = {
  timeless: 'Intemporel',
  comeback: 'Rétro de retour',
  modern: 'Moderne',
  vintage: "Moins donné aujourd'hui",
};

/** Swiss births weigh eight times more: France records about eight times as many each year. */
const SWISS_WEIGHT = 8;
/** Weighted Swiss usage from which a name counts as more typical of Switzerland. */
const SWISS_RATIO = 3;
const SWISS_MIN_BIRTHS = 10;

/** Clearly more given in Switzerland, relative to its size, than in France over the last five years. */
export function isMoreSwiss(entry: Pick<NameEntry, 'recentFR' | 'recentCH'>): boolean {
  return (
    entry.recentCH >= SWISS_MIN_BIRTHS &&
    entry.recentCH * SWISS_WEIGHT >= entry.recentFR * SWISS_RATIO
  );
}

export type TraitKey =
  'traditions' | 'themes' | 'styles' | 'syllables' | 'endings' | 'shapes' | 'reach';

/** Selected option ids per group; an empty list means « no restriction ». */
export type TraitFilters = Record<TraitKey, string[]>;

export interface TraitGroup {
  key: TraitKey;
  title: string;
  hint?: string;
  options: Array<{ id: string; label: string }>;
  /** « any »: one selected option is enough. « all »: every selected option must hold. */
  match: 'any' | 'all';
  /** Options the name satisfies. */
  valuesOf(entry: NameEntry): readonly string[];
}

const CURATED_HINT = 'Renseigné surtout pour les 2 000 prénoms les plus donnés';

function toOptions(labels: Record<string, string>): TraitGroup['options'] {
  return Object.entries(labels).map(([id, label]) => ({ id, label }));
}

export const TRAIT_GROUPS: readonly TraitGroup[] = [
  {
    key: 'traditions',
    title: 'Tradition religieuse',
    hint: CURATED_HINT,
    options: toOptions(TRADITION_LABELS),
    match: 'any',
    valuesOf: (entry) => entry.traditions ?? [],
  },
  {
    key: 'themes',
    title: 'Thème du sens',
    hint: CURATED_HINT,
    options: toOptions(THEME_LABELS),
    match: 'any',
    valuesOf: (entry) => entry.themes ?? [],
  },
  {
    key: 'styles',
    title: 'Style et époque',
    hint: 'Calculé sur les naissances en France depuis 1900',
    options: [...toOptions(STYLE_LABELS), { id: 'trending', label: 'En vogue' }],
    match: 'any',
    valuesOf: (entry) => [
      ...(entry.style ? [entry.style] : []),
      ...(entry.trend === 'up' ? ['trending'] : []),
    ],
  },
  {
    key: 'syllables',
    title: 'Syllabes',
    hint: 'Estimation selon la prononciation française',
    options: [
      { id: '1', label: '1 syllabe' },
      { id: '2', label: '2 syllabes' },
      { id: '3', label: '3 syllabes' },
      { id: '4', label: '4 syllabes et plus' },
    ],
    match: 'any',
    valuesOf: (entry) => [String(Math.min(4, countSyllables(entry.name)))],
  },
  {
    key: 'endings',
    title: 'Terminaison',
    options: [
      { id: 'a', label: '-a' },
      { id: 'o', label: '-o' },
      { id: 'i', label: '-i, -ie, -y' },
      { id: 'e', label: '-é, -ée' },
      { id: 'el', label: '-el, -elle' },
      { id: 'n', label: '-an, -en, -in, -on' },
      { id: 'ine', label: '-ine, -ène, -ane' },
    ],
    match: 'any',
    valuesOf: (entry) => {
      const ending = endingOf(entry.name);
      return ending ? [ending] : [];
    },
  },
  {
    key: 'shapes',
    title: 'Forme',
    options: [
      { id: 'simple', label: 'Prénom simple' },
      { id: 'compound', label: 'Prénom composé' },
    ],
    match: 'any',
    valuesOf: (entry) => [isCompound(entry.name) ? 'compound' : 'simple'],
  },
  {
    key: 'reach',
    title: 'Suisse et international',
    hint: 'Les choix se cumulent',
    options: [
      { id: 'swiss', label: 'Bien plus donné en Suisse' },
      { id: 'international', label: 'Facile en français, allemand et anglais' },
      { id: 'plain', label: 'Sans accent' },
    ],
    match: 'all',
    valuesOf: (entry) => [
      ...(isMoreSwiss(entry) ? ['swiss'] : []),
      ...(entry.international ? ['international'] : []),
      ...(hasAccent(entry) ? [] : ['plain']),
    ],
  },
];

export const EMPTY_TRAITS: TraitFilters = {
  traditions: [],
  themes: [],
  styles: [],
  syllables: [],
  endings: [],
  shapes: [],
  reach: [],
};

export function matchesTraits(entry: NameEntry, traits: TraitFilters): boolean {
  return TRAIT_GROUPS.every((group) => {
    const selected = traits[group.key];
    if (selected.length === 0) return true;
    const values = group.valuesOf(entry);
    return group.match === 'all'
      ? selected.every((id) => values.includes(id))
      : selected.some((id) => values.includes(id));
  });
}

/** Number of groups with at least one selected option. */
export function countTraits(traits: TraitFilters): number {
  return TRAIT_GROUPS.filter((group) => traits[group.key].length > 0).length;
}

export function toggleTrait(traits: TraitFilters, key: TraitKey, id: string): TraitFilters {
  const list = traits[key];
  return {
    ...traits,
    [key]: list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
  };
}

/** Coerces any parsed value into well-formed filters, dropping unknown options. */
export function sanitizeTraits(input: unknown): TraitFilters {
  const raw =
    input && typeof input === 'object' && !Array.isArray(input)
      ? (input as Record<string, unknown>)
      : {};
  const result: TraitFilters = { ...EMPTY_TRAITS };
  for (const { key, options } of TRAIT_GROUPS) {
    const stored = raw[key];
    if (!Array.isArray(stored)) continue;
    result[key] = options.map((option) => option.id).filter((id) => stored.includes(id));
  }
  return result;
}

/** Whether there is more to read about a name than its short meaning. */
export function hasProfile(entry: NameEntry): boolean {
  return Boolean(
    entry.etymology ||
    entry.character ||
    entry.traditions?.length ||
    entry.themes?.length ||
    entry.uncertain,
  );
}
