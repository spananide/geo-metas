import { Link } from 'react-router';
import { PageHeader } from '../components/PageHeader.tsx';
import { countries, metas } from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { buildSession } from '../lib/leitner.ts';
import { learned, streak } from '../lib/store.ts';
import { useProgress } from '../lib/useStore.ts';
import { CONTINENT_LABEL, type Continent } from '../types.ts';

const CONTINENTS: Continent[] = ['europa', 'amerika', 'asien', 'ozeanien', 'afrika'];

const QUICK_QUIZZES = [
  { to: '/quiz?typ=meta-land&n=10', label: 'Meta → Land' },
  { to: '/quiz?typ=vorwahl&n=10', label: 'Vorwahl' },
  { to: '/quiz?typ=passt-nicht&n=10', label: 'Welches passt nicht?' },
];

export default function Start() {
  const progress = useProgress();
  const todayStr = today();

  const allMetaIds = metas.map((m) => m.id);
  const sessionIds = buildSession(allMetaIds, progress.cards, todayStr, 20);
  const dueCount = sessionIds.filter((id) => Boolean(progress.cards[id])).length;
  const newCount = sessionIds.length - dueCount;

  const currentStreak = streak(progress.days, todayStr);
  const totalLearned = learned(progress, allMetaIds);

  const countryContinent = new Map(countries.map((c) => [c.id, c.continent]));
  const continentRows = CONTINENTS.map((continent) => {
    const ids = metas
      .filter((m) => countryContinent.get(m.country) === continent)
      .map((m) => m.id);
    const done = learned(progress, ids);
    return {
      continent,
      label: CONTINENT_LABEL[continent],
      done,
      total: ids.length,
    };
  }).filter((row) => row.total > 0);

  return (
    <div className="space-y-10">
      <PageHeader
        title="Metawissen"
        subtitle="GeoGuessr-Hinweise pro Land nachschlagen und systematisch einprägen."
      />

      {/* 1. Heute lernen */}
      <section className="rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Heute lernen
            </h2>
            {sessionIds.length > 0 ? (
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {sessionIds.length} Karten
                </span>{' '}
                in der heutigen Sitzung ({dueCount} fällig · {newCount} neu)
              </p>
            ) : (
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Alles erledigt für heute.{' '}
                <Link
                  to="/quiz"
                  className="font-medium text-accent underline-offset-4 hover:underline dark:text-teal-400"
                >
                  Zum Quiz
                </Link>
              </p>
            )}
          </div>

          {sessionIds.length > 0 && (
            <Link
              to="/lernen"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800"
            >
              Jetzt lernen
            </Link>
          )}
        </div>
      </section>

      {/* 2. Lernserie und Gesamtfortschritt */}
      <section className="flex flex-wrap gap-x-8 gap-y-2 border-y border-zinc-200 py-4 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
        <div>
          Lernserie:{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {currentStreak} {currentStreak === 1 ? 'Tag' : 'Tage'}
          </span>
        </div>
        <div>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {totalLearned} von {metas.length}
          </span>{' '}
          Metas gelernt
        </div>
      </section>

      {/* 3. Fortschritt nach Kontinent */}
      {continentRows.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Fortschritt nach Kontinent
          </h2>
          <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {continentRows.map((row) => {
              const pct = row.total > 0 ? Math.round((row.done / row.total) * 100) : 0;
              return (
                <Link
                  key={row.continent}
                  to={`/laender?k=${row.continent}`}
                  className="flex items-center gap-4 px-4 py-3 text-sm transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                >
                  <span className="w-24 shrink-0 font-medium text-zinc-900 dark:text-zinc-100">
                    {row.label}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-150"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-14 shrink-0 text-right tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                    {row.done}/{row.total}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Schnelles Quiz */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Schnelles Quiz
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {QUICK_QUIZZES.map((q) => (
            <Link
              key={q.to}
              to={q.to}
              className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-accent hover:text-accent dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              {q.label}
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Footer note */}
      <footer className="pt-2 text-xs text-zinc-500 dark:text-zinc-400">
        Inhalte von Claude geschrieben. Als „unsicher“ markierte Metas bitte selbst prüfen.
      </footer>
    </div>
  );
}
