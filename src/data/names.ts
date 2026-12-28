import type { NameDetails, NameEntry, NamesMeta } from './types';

let cache: Promise<NameEntry[]> | null = null;
let profilesFailed = false;

/** True when the names were loaded without their curated profiles. */
export function areProfilesMissing(): boolean {
  return profilesFailed;
}

function dataUrl(file: string): string {
  return `${import.meta.env.BASE_URL}data/${file}`;
}

/** Curated profiles by name id; the site keeps working without them. */
async function loadDetails(): Promise<Record<string, NameDetails>> {
  try {
    const response = await fetch(dataUrl('details.json'));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const details = (await response.json()) as Record<string, NameDetails>;
    profilesFailed = false;
    return details;
  } catch {
    profilesFailed = true;
    return {};
  }
}

async function fetchNames(): Promise<NameEntry[]> {
  const [response, details] = await Promise.all([fetch(dataUrl('names.json')), loadDetails()]);
  if (!response.ok) throw new Error(`Impossible de charger les prénoms (${response.status})`);
  const entries = (await response.json()) as NameEntry[];
  return entries.map((entry) => {
    const extra = details[entry.id];
    return extra ? { ...entry, ...extra } : entry;
  });
}

/** Loads and caches the static dataset shipped in `public/data`. */
export function loadNames(): Promise<NameEntry[]> {
  if (!cache) {
    cache = fetchNames();
    cache.catch(() => {
      cache = null;
    });
  }
  return cache;
}

export async function loadNamesMeta(): Promise<NamesMeta | null> {
  try {
    const response = await fetch(dataUrl('names.meta.json'));
    if (!response.ok) return null;
    return (await response.json()) as NamesMeta;
  } catch {
    return null;
  }
}

export function indexById(entries: NameEntry[]): Map<string, NameEntry> {
  return new Map(entries.map((entry) => [entry.id, entry]));
}
