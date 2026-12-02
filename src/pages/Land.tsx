import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { MetaCard } from '../components/MetaCard.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import {
  categories,
  countryById,
  metas,
  metasByCountry,
} from '../data/index.ts';
import { UNITS } from '../lib/lessons.ts';
import { CONTINENT_LABEL, COVERAGE_LABEL, type Coverage } from '../types.ts';

const COVERAGE_NOTE: Partial<Record<Coverage, string>> = {
  'nur-trekker': 'Nur Trekker-Aufnahmen.',
  teilweise: 'Nur teilweise Abdeckung.',
  unsicher: 'Abdeckung nicht sicher geprüft.',
};

const HEMISPHERE_LABEL: Record<'N' | 'S' | 'beide', string> = {
  N: 'Nord',
  S: 'Süd',
  beide: 'beide',
};

export default function Land() {
  const { id } = useParams();
  const location = useLocation();
  const country = id ? countryById.get(id) : undefined;

  useEffect(() => {
    if (country) {
      document.title = `${country.name} – Metawissen`;
      return () => {
        document.title = 'Metawissen';
      };
    }
    return undefined;
  }, [country]);

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        el.scrollIntoView();
      }
    }
  }, [location.hash, id]);

  const countryMetas = useMemo(
    () => (country ? metasByCountry.get(country.id) ?? [] : []),
    [country],
  );

  const categorySections = useMemo(() => {
    return categories
      .map((cat) => {
        const items = countryMetas.filter((m) => m.category === cat.id);
        const nonRegion = items.filter((m) => !m.region);
        const region = items.filter((m) => Boolean(m.region));
        return {
          category: cat,
          metas: [...nonRegion, ...region],
        };
      })
      .filter((s) => s.metas.length > 0);
  }, [countryMetas]);

  const confusionCountryIds = useMemo(() => {
    if (!country) return [];
    const ids = new Set<string>();
    for (const m of countryMetas) {
      for (const cf of m.confusions ?? []) {
        if (cf.country !== country.id && countryById.has(cf.country)) {
          ids.add(cf.country);
        }
      }
    }
    for (const m of metas) {
      if (m.country === country.id) continue;
      if (m.confusions?.some((cf) => cf.country === country.id)) {
        if (countryById.has(m.country)) {
          ids.add(m.country);
        }
      }
    }
    return [...ids].sort((a, b) =>
      (countryById.get(a)?.name ?? a).localeCompare(
        countryById.get(b)?.name ?? b,
        'de',
      ),
    );
  }, [country, countryMetas]);

  if (!country) {
    return (
      <div>
        <PageHeader title="Land nicht gefunden" />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Dieses Land ist nicht im Verzeichnis.
        </p>
        <Link
          to="/laender"
          className="mt-4 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline dark:text-teal-400"
        >
          Zur Länderübersicht
        </Link>
      </div>
    );
  }

  const coverageNote = COVERAGE_NOTE[country.coverage];

  return (
    <div className="max-w-[720px] space-y-8">
      {/* Header */}
      <header className="space-y-5 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            <Flag id={country.id} className="text-[48px] leading-none" />
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {country.name}
              </h1>
              <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                {[country.region, CONTINENT_LABEL[country.continent]]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {UNITS.some((u) => u.countries.includes(country.id)) && (
              <Link
                to={`/training?einheit=${UNITS.find((u) => u.countries.includes(country.id))!.id}`}
                className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800"
              >
                Lernen
              </Link>
            )}
            <Link
              to={`/vergleich?l=${country.id}`}
              className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
            >
              Vergleichen
            </Link>
          </div>
        </div>

        {coverageNote && (
          <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
            {coverageNote}
          </p>
        )}

        <dl className="grid grid-cols-1 gap-x-8 gap-y-2.5 text-sm sm:grid-cols-2">
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-900">
            <dt className="text-zinc-500 dark:text-zinc-400">Vorwahl</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">
              {country.phone || '–'}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-900">
            <dt className="text-zinc-500 dark:text-zinc-400">Domain</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">
              {country.tld || '–'}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-900">
            <dt className="text-zinc-500 dark:text-zinc-400">Fahrseite</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">
              {country.drivingSide}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-900">
            <dt className="text-zinc-500 dark:text-zinc-400">Halbkugel</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">
              {HEMISPHERE_LABEL[country.hemisphere]}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-900">
            <dt className="text-zinc-500 dark:text-zinc-400">Abdeckung</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">
              {COVERAGE_LABEL[country.coverage]}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-900">
            <dt className="text-zinc-500 dark:text-zinc-400">Sprachen</dt>
            <dd className="text-right font-medium text-zinc-900 dark:text-zinc-100">
              {country.languages.join(', ') || '–'}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-900">
            <dt className="text-zinc-500 dark:text-zinc-400">Schrift</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-100">
              {country.script || '–'}
            </dd>
          </div>
          {country.specialChars.length > 0 && (
            <div className="flex justify-between gap-4 border-b border-zinc-100 pb-1.5 dark:border-zinc-900">
              <dt className="text-zinc-500 dark:text-zinc-400">Sonderzeichen</dt>
              <dd className="font-medium tracking-wider text-zinc-900 dark:text-zinc-100">
                {country.specialChars.join(' ')}
              </dd>
            </div>
          )}
        </dl>
      </header>

      {/* In-page anchor navigation */}
      {categorySections.length > 0 && (
        <nav aria-label="Kategorien" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {categorySections.map(({ category }) => (
            <Link
              key={category.id}
              to={`#cat-${category.id}`}
              className="text-zinc-600 underline-offset-4 transition-colors duration-150 hover:text-accent hover:underline dark:text-zinc-400 dark:hover:text-teal-400"
            >
              {category.name}
            </Link>
          ))}
        </nav>
      )}

      {/* Metas grouped by category */}
      {categorySections.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Für dieses Land sind noch keine Metas hinterlegt.
        </p>
      ) : (
        <div className="space-y-10">
          {categorySections.map(({ category, metas: items }) => (
            <section key={category.id} className="space-y-4">
              <h2
                id={`cat-${category.id}`}
                className="scroll-mt-20 text-lg font-semibold text-zinc-900 dark:text-zinc-100"
              >
                {category.name}
              </h2>
              <div className="space-y-3">
                {items.map((m) => (
                  <MetaCard key={m.id} meta={m} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Verwechslungsgefahr */}
      {confusionCountryIds.length > 0 && (
        <section className="space-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Verwechslungsgefahr
          </h2>
          <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {confusionCountryIds.map((otherId) => {
              const other = countryById.get(otherId)!;
              return (
                <li
                  key={otherId}
                  className="flex items-center justify-between gap-4 py-2.5 text-sm"
                >
                  <Link
                    to={`/laender/${otherId}`}
                    className="flex items-center gap-2.5 font-medium text-zinc-900 transition-colors duration-150 hover:text-accent dark:text-zinc-100 dark:hover:text-teal-400"
                  >
                    <Flag id={otherId} />
                    <span>{other.name}</span>
                  </Link>
                  <Link
                    to={`/vergleich?l=${country.id},${otherId}`}
                    className="text-xs font-medium text-accent underline-offset-4 hover:underline dark:text-teal-400"
                  >
                    Vergleichen
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
