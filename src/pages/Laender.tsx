import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { WorldMap } from '../components/WorldMap.tsx';
import { cardMetasByCountry, countries } from '../data/index.ts';
import { learned } from '../lib/store.ts';
import { useProgress } from '../lib/useStore.ts';
import {
  CONTINENT_LABEL,
  COVERAGE_LABEL,
  type Continent,
  type Coverage,
} from '../types.ts';

const CONTINENTS: Continent[] = ['europa', 'amerika', 'asien', 'ozeanien', 'afrika'];
const COVERAGES: Coverage[] = ['offiziell', 'teilweise', 'nur-trekker', 'unsicher'];

function useIsDark(): boolean {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false,
  );

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains('dark'));
    update();
    const obs = new MutationObserver(update);
    obs.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  return dark;
}

function blendHex(a: [number, number, number], b: [number, number, number], t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * clamped);
  const g = Math.round(a[1] + (b[1] - a[1]) * clamped);
  const bl = Math.round(a[2] + (b[2] - a[2]) * clamped);
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export default function Laender() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const progress = useProgress();
  const isDark = useIsDark();

  const view = searchParams.get('ansicht') === 'liste' ? 'liste' : 'karte';
  const rawContinent = searchParams.get('k');
  const selectedContinent = CONTINENTS.includes(rawContinent as Continent)
    ? (rawContinent as Continent)
    : null;
  const rawCoverage = searchParams.get('a');
  const selectedCoverage = COVERAGES.includes(rawCoverage as Coverage)
    ? (rawCoverage as Coverage)
    : null;

  const updateParams = (patch: {
    ansicht?: 'karte' | 'liste';
    k?: Continent | null;
    a?: Coverage | null;
  }) => {
    const next = new URLSearchParams(searchParams);
    if (patch.ansicht !== undefined) {
      if (patch.ansicht === 'liste') next.set('ansicht', 'liste');
      else next.delete('ansicht');
    }
    if (patch.k !== undefined) {
      if (patch.k) next.set('k', patch.k);
      else next.delete('k');
    }
    if (patch.a !== undefined) {
      if (patch.a) next.set('a', patch.a);
      else next.delete('a');
    }
    setSearchParams(next, { replace: true });
  };

  const filteredCountries = useMemo(
    () =>
      countries.filter((c) => {
        if (selectedContinent && c.continent !== selectedContinent) return false;
        if (selectedCoverage && c.coverage !== selectedCoverage) return false;
        return true;
      }),
    [selectedContinent, selectedCoverage],
  );

  const filteredIds = useMemo(
    () => new Set(filteredCountries.map((c) => c.id)),
    [filteredCountries],
  );

  const focusIds = useMemo(() => {
    if (!selectedContinent) return undefined;
    return countries
      .filter((c) => c.continent === selectedContinent)
      .map((c) => c.id);
  }, [selectedContinent]);

  const fillForCountry = (id: string): string => {
    const outsideColor = isDark ? '#27272a' : '#e4e4e7';
    if (!filteredIds.has(id)) return outsideColor;

    const countryMetas = cardMetasByCountry.get(id) ?? [];
    if (countryMetas.length === 0) return outsideColor;

    const ids = countryMetas.map((m) => m.id);
    const ratio = learned(progress, ids) / ids.length;
    const startRgb: [number, number, number] = isDark ? [19, 78, 74] : [204, 251, 241];
    const endRgb: [number, number, number] = [15, 118, 110];
    return blendHex(startRgb, endRgb, ratio);
  };

  const titleForCountry = (id: string): string => {
    const country = countries.find((c) => c.id === id);
    if (!country) return id;
    const countryMetas = cardMetasByCountry.get(id) ?? [];
    if (countryMetas.length === 0) return country.name;
    const ids = countryMetas.map((m) => m.id);
    const done = learned(progress, ids);
    return `${country.name} (${done}/${ids.length} gelernt)`;
  };

  const groupedByContinent = useMemo(() => {
    return CONTINENTS.map((cont) => ({
      continent: cont,
      label: CONTINENT_LABEL[cont],
      items: filteredCountries.filter((c) => c.continent === cont),
    })).filter((g) => g.items.length > 0);
  }, [filteredCountries]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Länder"
        subtitle={`${countries.length} Länder mit Street View`}
        actions={
          <div
            role="group"
            aria-label="Ansicht wählen"
            className="inline-flex rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-800"
          >
            <button
              type="button"
              onClick={() => updateParams({ ansicht: 'karte' })}
              aria-pressed={view === 'karte'}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                view === 'karte'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Karte
            </button>
            <button
              type="button"
              onClick={() => updateParams({ ansicht: 'liste' })}
              aria-pressed={view === 'liste'}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                view === 'liste'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Liste
            </button>
          </div>
        }
      />

      {/* Filter row: Continent chips + Coverage select */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Kontinent">
          <button
            type="button"
            aria-pressed={selectedContinent === null}
            onClick={() => updateParams({ k: null })}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
              selectedContinent === null
                ? 'border-accent bg-teal-50 text-accent dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300'
                : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
            }`}
          >
            Alle
          </button>
          {CONTINENTS.map((cont) => {
            const active = selectedContinent === cont;
            return (
              <button
                key={cont}
                type="button"
                aria-pressed={active}
                onClick={() => updateParams({ k: active ? null : cont })}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? 'border-accent bg-teal-50 text-accent dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300'
                    : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
                }`}
              >
                {CONTINENT_LABEL[cont]}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <span>Abdeckung</span>
          <select
            value={selectedCoverage ?? ''}
            onChange={(e) =>
              updateParams({
                a: e.target.value ? (e.target.value as Coverage) : null,
              })
            }
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-900 transition-colors duration-150 focus:border-accent focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="">Alle</option>
            {COVERAGES.map((cov) => (
              <option key={cov} value={cov}>
                {COVERAGE_LABEL[cov]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {view === 'karte' ? (
        <div className="space-y-3">
          <WorldMap
            fill={fillForCountry}
            onSelect={(id) => navigate(`/laender/${id}`)}
            focus={focusIds}
            title={titleForCountry}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <div className="flex items-center gap-2">
              <span>nicht gelernt</span>
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="inline-block h-2.5 w-4 rounded-xs bg-[#ccfbf1] dark:bg-[#134e4a]" />
                <span className="inline-block h-2.5 w-4 rounded-xs bg-[#5eead4] dark:bg-[#115e59]" />
                <span className="inline-block h-2.5 w-4 rounded-xs bg-[#0f766e]" />
              </span>
              <span>gelernt</span>
            </div>
            <p>Land anklicken für den Steckbrief.</p>
          </div>
        </div>
      ) : groupedByContinent.length === 0 ? (
        <p className="py-8 text-sm text-zinc-500 dark:text-zinc-400">
          Keine Länder für diese Auswahl.
        </p>
      ) : (
        <div className="space-y-8">
          {groupedByContinent.map((group) => (
            <section key={group.continent}>
              <h2 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {group.label}
              </h2>
              <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {group.items.map((c) => {
                  const countryMetas = cardMetasByCountry.get(c.id) ?? [];
                  const ids = countryMetas.map((m) => m.id);
                  const done = learned(progress, ids);
                  return (
                    <Link
                      key={c.id}
                      to={`/laender/${c.id}`}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Flag id={c.id} />
                        <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                          {c.name}
                        </span>
                        <span className="hidden truncate text-xs text-zinc-500 sm:inline dark:text-zinc-400">
                          {c.region}
                        </span>
                        {c.coverage !== 'offiziell' && (
                          <span className="shrink-0 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                            {COVERAGE_LABEL[c.coverage]}
                          </span>
                        )}
                      </span>

                      <span className="flex shrink-0 items-center gap-3">
                        <span className="tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                          {ids.length} {ids.length === 1 ? 'Meta' : 'Metas'}
                        </span>
                        <ProgressBar
                          value={done}
                          max={ids.length}
                          className="hidden w-24 sm:block"
                          label={c.name}
                        />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
