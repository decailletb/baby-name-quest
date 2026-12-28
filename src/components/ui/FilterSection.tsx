import { useId, type ReactNode } from 'react';

/** Titled group of chips inside a filter panel. */
export function FilterSection({
  title,
  hint,
  grid = false,
  children,
}: {
  title: string;
  hint?: string;
  grid?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="text-sm font-semibold text-stone-700">
        {title}
        {hint ? <span className="ml-2 text-xs font-normal text-stone-500">{hint}</span> : null}
      </h3>
      <div
        role="group"
        aria-labelledby={id}
        className={
          grid ? 'mt-2 grid grid-cols-7 gap-1.5 sm:grid-cols-9' : 'mt-2 flex flex-wrap gap-2'
        }
      >
        {children}
      </div>
    </section>
  );
}
