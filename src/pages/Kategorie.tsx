import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { FilterBar } from '../components/FilterBar.tsx';
import { MetaCard } from '../components/MetaCard.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import {
  categoryById,
  countryById,
  metasByCategory,
} from '../data/index.ts';
import {
  applyFilter,
  filterFromParams,
  filterToParams,
  type Filter,
} from '../lib/filters.ts';
import { CONTINENT_LABEL, type Continent } from '../types.ts';

const CONTINENTS: Continent[] = ['europa', 'amerika', 'asien', 'ozeanien', 'afrika'];

export default function Kategorie() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = id ? categoryById.get(id) : undefined;

  const filter = useMemo(() => {
    const parsed = filterFromParams(searchParams);
    return {
      ...parsed,
      categories: [],
      countries: [],
    };
  }, [searchParams]);

  const setFilter = (next: Filter) => {
    const params = filterToParams({
      ...next,
      categories: [],
      countries: [],
    });
    setSearchParams(params, { replace: true });
  };

  const filteredMetas = useMemo(() => {
    if (!category) return [];
    const base = metasByCategory.get(category.id) ?? [];
    return applyFilter(base, countryById, filter);
  }, [category, filter]);

  const grouped = useMemo(() => {
    return CONTINENTS.map((cont) => ({
      continent: cont,
      label: CONTINENT_LABEL[cont],
      items: filteredMetas.filter(
        (m) => countryById.get(m.country)?.continent === cont,
      ),
    })).filter((g) => g.items.length > 0);
  }, [filteredMetas]);

  if (!category) {
    return (
      <div>
        <PageHeader title="Kategorie nicht gefunden" />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Diese Kategorie existiert nicht.
        </p>
        <Link
          to="/kategorien"
          className="mt-4 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline dark:text-teal-400"
        >
          Alle Kategorien
        </Link>
      </div>
    );
  }

  const learnParams = filterToParams({ ...filter, categories: [category.id] });
  const quizParams = filterToParams({ ...filter, categories: [category.id] });
  quizParams.set('typ', 'meta-land');

  return (
    <div className="space-y-6">
      <PageHeader
        title={category.name}
        subtitle={category.description}
        actions={
          <>
            <Link
              to={`/lernen?${learnParams.toString()}`}
              className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800"
            >
              Diese lernen
            </Link>
            <Link
              to={`/quiz?${quizParams.toString()}`}
              className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
            >
              Quiz
            </Link>
          </>
        }
      />

      <FilterBar
        filter={filter}
        onChange={setFilter}
        show={['continents', 'difficulties', 'reliabilities']}
      />

      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {filteredMetas.length} {filteredMetas.length === 1 ? 'Meta' : 'Metas'}
      </p>

      {grouped.length === 0 ? (
        <p className="py-8 text-sm text-zinc-500 dark:text-zinc-400">
          Keine Metas für diese Filterauswahl.
        </p>
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <section key={group.continent} className="space-y-3">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {group.label}
              </h2>
              <div className="space-y-3">
                {group.items.map((m) => (
                  <MetaCard key={m.id} meta={m} showCountry />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
