export type Gender = 'f' | 'm' | 'x';
export type Trend = 'up' | 'stable' | 'down';
/** How the use of a name evolved since 1900 (French births). */
export type NameStyle = 'timeless' | 'comeback' | 'modern' | 'vintage';
/** Religious or mythological tradition a name belongs to; `aucune` stands alone. */
export type Tradition = 'chretienne' | 'juive' | 'musulmane' | 'hindoue' | 'mythologie' | 'aucune';
export type Theme =
  | 'nature'
  | 'lumiere'
  | 'force'
  | 'amour'
  | 'sagesse'
  | 'paix'
  | 'divin'
  | 'joie'
  | 'noblesse'
  | 'beaute';

/** Curated profile of a name, shipped apart in `public/data/details.json` (keyed by id). */
export interface NameDetails {
  /** One or two sentences on the language, the roots and the history of the name. */
  etymology?: string;
  /** Traits traditionally drawn from the meaning, e.g. « courage, loyauté ». */
  character?: string;
  traditions?: Tradition[];
  themes?: Theme[];
  /** Easy to read and say in French, German and English. */
  international?: boolean;
  /** The etymology is debated or unknown. */
  uncertain?: boolean;
}

/** One first name as produced by `scripts/build-names.ts` in `public/data/names.json`. */
export interface NameEntry extends NameDetails {
  id: string;
  name: string;
  gender: Gender;
  countFR: number;
  countCH: number;
  recentFR: number;
  recentCH: number;
  popularityRank: number;
  trend: Trend;
  firstLetter: string;
  length: number;
  origin?: string;
  /** Short French meaning of the name (curated), e.g. « force de Dieu ». */
  meaning?: string;
  style?: NameStyle;
}

export interface NamesMeta {
  generatedAt: string;
  total: number;
  sources: Array<{ name: string; url: string; licence?: string; years?: string }>;
}

/** Gender the couple is looking for; `both` keeps every name. */
export type GenderPreference = 'f' | 'm' | 'both';

export const GENDER_LABELS: Record<Gender, string> = {
  f: 'Fille',
  m: 'Garçon',
  x: 'Mixte',
};

export const TREND_LABELS: Record<Trend, string> = {
  up: 'En hausse',
  stable: 'Stable',
  down: 'En baisse',
};

export const GENDER_PREFERENCE_LABELS: Record<GenderPreference, string> = {
  f: 'Une fille',
  m: 'Un garçon',
  both: 'Les deux',
};
