import { categories } from '../data/index.ts';
import type { Filter } from '../lib/filters.ts';
import {
  CONTINENT_LABEL,
  DIFFICULTY_LABEL,
  RELIABILITY_LABEL,
  type Continent,
  type Difficulty,
  type Reliability,
} from '../types.ts';

export type FilterGroup = 'continents' | 'categories' | 'difficulties' | 'reliabilities';

const CONTINENTS: Continent[] = ['europa', 'amerika', 'asien', 'ozeanien', 'afrika'];
const DIFFICULTIES: Difficulty[] = ['einsteiger', 'fortgeschritten', 'profi'];
const RELIABILITIES: Reliability[] = ['sicher', 'meistens', 'unsicher'];

const GROUP_CONFIG: Record<
  FilterGroup,
  { label: string; options: { id: string; label: string }[] }
> = {
  continents: {
    label: 'Kontinent',
    options: CONTINENTS.map((id) => ({ id, label: CONTINENT_LABEL[id] })),
  },
  categories: {
    label: 'Kategorie',
    options: categories.map((cat) => ({ id: cat.id, label: cat.name })),
  },
  difficulties: {
    label: 'Schwierigkeit',
    options: DIFFICULTIES.map((id) => ({ id, label: DIFFICULTY_LABEL[id] })),
  },
  reliabilities: {
    label: 'Zuverlässigkeit',
    options: RELIABILITIES.map((id) => ({ id, label: RELIABILITY_LABEL[id] })),
  },
};

export function FilterBar({
  filter,
  onChange,
  show,
}: {
  filter: Filter;
  onChange: (f: Filter) => void;
  show: FilterGroup[];
}) {
  const toggle = (group: FilterGroup, id: string) => {
    const current = filter[group];
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    onChange({ ...filter, [group]: next });
  };

  const hasActive = show.some((group) => filter[group].length > 0);

  const reset = () => {
    const next = { ...filter };
    for (const group of show) {
      next[group] = [];
    }
    onChange(next);
  };

  return (
    <div className="space-y-2.5">
      {show.map((group) => {
        const cfg = GROUP_CONFIG[group];
        const selected = new Set(filter[group]);
        return (
          <div key={group} className="flex flex-wrap items-center gap-1.5">
            <span className="w-full text-xs font-medium text-zinc-500 sm:w-28 sm:shrink-0 dark:text-zinc-400">
              {cfg.label}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {cfg.options.map((opt) => {
                const active = selected.has(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggle(group, opt.id)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                      active
                        ? 'border-accent bg-teal-50 text-accent dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {hasActive && (
        <div className="pt-0.5 sm:pl-28">
          <button
            type="button"
            onClick={reset}
            className="text-xs font-medium text-zinc-500 underline-offset-4 transition-colors duration-150 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Zurücksetzen
          </button>
        </div>
      )}
    </div>
  );
}
