import { areProfilesMissing } from '../data/names';
import { TRAIT_GROUPS, toggleTrait, type TraitFilters } from '../data/traits';
import { Chip } from './ui/Chip';
import { FilterSection } from './ui/FilterSection';

interface TraitSectionsProps {
  traits: TraitFilters;
  onChange(next: TraitFilters): void;
}

/** Filters on tradition, meaning, era, sound and reach, shared by the queue and the list. */
export function TraitSections({ traits, onChange }: TraitSectionsProps) {
  return (
    <>
      {areProfilesMissing() ? (
        <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          Les fiches des prénoms n'ont pas pu être chargées : les filtres par tradition et par thème
          ne donneront aucun résultat. Rechargez la page pour réessayer.
        </p>
      ) : null}
      {TRAIT_GROUPS.map((group) => (
        <FilterSection key={group.key} title={group.title} hint={group.hint}>
          {group.options.map((option) => (
            <Chip
              key={option.id}
              selected={traits[group.key].includes(option.id)}
              onClick={() => onChange(toggleTrait(traits, group.key, option.id))}
            >
              {option.label}
            </Chip>
          ))}
        </FilterSection>
      ))}
    </>
  );
}
