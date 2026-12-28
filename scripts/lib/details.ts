import { readFileSync } from 'node:fs';

const TRADITIONS = ['chretienne', 'juive', 'musulmane', 'hindoue', 'mythologie', 'aucune'];
const THEMES = [
  'nature',
  'lumiere',
  'force',
  'amour',
  'sagesse',
  'paix',
  'divin',
  'joie',
  'noblesse',
  'beaute',
];

/** Curated profile of a name (data/details.json); mirrors `NameDetails` in src/data/types.ts. */
export interface NameDetails {
  etymology?: string;
  character?: string;
  traditions?: string[];
  themes?: string[];
  international?: boolean;
  uncertain?: boolean;
}

function checkCodes(name: string, field: string, values: string[] | undefined, known: string[]) {
  const unknown = (values ?? []).filter((value) => !known.includes(value));
  if (unknown.length > 0) throw new Error(`details.json: ${name}: unknown ${field} ${unknown}`);
}

/** Checks the codes used by the filters: a typo would silently hide a name. */
export function checkDetails(name: string, details: NameDetails): void {
  checkCodes(name, 'tradition', details.traditions, TRADITIONS);
  checkCodes(name, 'theme', details.themes, THEMES);
  if (details.traditions?.includes('aucune') && details.traditions.length > 1) {
    throw new Error(`details.json: ${name}: « aucune » excludes the other traditions`);
  }
}

/** Loads `{ "<name in lowercase, accents kept>": { … } }`, keyed like the merge key. */
export function loadDetails(path: string): Map<string, NameDetails> {
  const raw = JSON.parse(readFileSync(path, 'utf8')) as Record<string, NameDetails>;
  const table = new Map<string, NameDetails>();
  for (const [name, details] of Object.entries(raw)) {
    checkDetails(name, details);
    table.set(name.normalize('NFC').toLowerCase().trim(), details);
  }
  return table;
}
