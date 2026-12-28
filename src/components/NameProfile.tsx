import type { ReactNode } from 'react';
import { THEME_LABELS, TRADITION_LABELS, hasProfile } from '../data/traits';
import type { NameEntry } from '../data/types';
import { NameMeaning } from './NameBadges';
import { Badge } from './ui/Badge';

/** Meaning, etymology, character, traditions and themes of a name. */
export function NameProfile({ entry, className = '' }: { entry: NameEntry; className?: string }) {
  if (!entry.meaning && !hasProfile(entry)) {
    return (
      <p className={`text-sm text-stone-500 ${className}`}>
        La signification de ce prénom n'est pas encore renseignée.
      </p>
    );
  }
  return (
    <div className={`flex flex-col gap-3 text-sm text-stone-700 ${className}`}>
      <NameMeaning entry={entry} />
      {entry.uncertain ? (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
          Étymologie débattue ou inconnue : à prendre avec prudence.
        </p>
      ) : null}
      {hasProfile(entry) ? (
        <dl className="flex flex-col gap-3">
          {entry.etymology ? (
            <Item label="Étymologie">
              <p>{entry.etymology}</p>
            </Item>
          ) : null}
          {entry.character ? (
            <Item label="Caractère évoqué">
              <p className="first-letter:uppercase">{entry.character}</p>
            </Item>
          ) : null}
          {entry.traditions?.length ? (
            <Item label="Tradition religieuse">
              <BadgeList labels={entry.traditions.map((id) => TRADITION_LABELS[id])} />
            </Item>
          ) : null}
          {entry.themes?.length ? (
            <Item label="Thèmes">
              <BadgeList labels={entry.themes.map((id) => THEME_LABELS[id])} />
            </Item>
          ) : null}
        </dl>
      ) : null}
    </div>
  );
}

/** Collapsed profile for the compact rows of the favourites and matches. */
export function NameProfileDisclosure({ entry }: { entry: NameEntry }) {
  if (!entry.meaning && !hasProfile(entry)) return null;
  return (
    <details className="mt-2 rounded-xl bg-stone-50 px-3 ring-1 ring-stone-200">
      <summary className="min-h-10 cursor-pointer py-2.5 text-xs font-semibold text-stone-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500">
        Signification
        <span className="sr-only"> de {entry.name}</span>
      </summary>
      <NameProfile entry={entry} className="pb-3" />
    </details>
  );
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] tracking-wide text-stone-500 uppercase">{label}</dt>
      <dd className="mt-0.5 leading-snug">{children}</dd>
    </div>
  );
}

function BadgeList({ labels }: { labels: string[] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {labels.map((label) => (
        <Badge key={label} tone="stone">
          {label}
        </Badge>
      ))}
    </span>
  );
}
