import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { FilterBar } from '../components/FilterBar.tsx';
import { Flag } from '../components/Flag.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { Visual } from '../components/visuals/Visual.tsx';
import {
  categoryById,
  countryById,
  cardMetas,
  metas,
} from '../data/index.ts';
import { today } from '../lib/dates.ts';
import {
  applyFilter,
  filterFromParams,
  filterToParams,
  type Filter,
} from '../lib/filters.ts';
import { buildSession, type Rating } from '../lib/leitner.ts';
import { review, useProgress } from '../lib/useStore.ts';

type Mode = 'setup' | 'session' | 'done';

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable
  );
}

export default function Lernen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const progress = useProgress();
  const todayStr = today();

  const filter = useMemo(() => filterFromParams(searchParams), [searchParams]);

  const setFilter = (next: Filter) => {
    setSearchParams(filterToParams(next), { replace: true });
  };

  const removeCountry = (id: string) => {
    setFilter({
      ...filter,
      countries: filter.countries.filter((c) => c !== id),
    });
  };

  const metaById = useMemo(() => new Map(metas.map((m) => [m.id, m])), []);

  const filteredMetas = useMemo(
    () => applyFilter(cardMetas, countryById, filter),
    [filter],
  );

  const filteredIds = useMemo(
    () => filteredMetas.map((m) => m.id),
    [filteredMetas],
  );

  const plannedIds = useMemo(
    () => buildSession(filteredIds, progress.cards, todayStr, 20),
    [filteredIds, progress.cards, todayStr],
  );

  const dueCount = useMemo(
    () => plannedIds.filter((id) => Boolean(progress.cards[id])).length,
    [plannedIds, progress.cards],
  );
  const newCount = plannedIds.length - dueCount;

  const [mode, setMode] = useState<Mode>('setup');
  const [queue, setQueue] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [requeued, setRequeued] = useState<Set<string>>(() => new Set());
  const [counts, setCounts] = useState({ good: 0, hard: 0, wrong: 0 });

  const startSession = useCallback(() => {
    const ids = buildSession(filteredIds, progress.cards, today(), 20);
    if (ids.length === 0) {
      setMode('setup');
      return;
    }
    setQueue(ids);
    setIdx(0);
    setFlipped(false);
    setRequeued(new Set());
    setCounts({ good: 0, hard: 0, wrong: 0 });
    setMode('session');
  }, [filteredIds, progress.cards]);

  const currentId = mode === 'session' ? queue[idx] : undefined;
  const currentMeta = currentId ? metaById.get(currentId) : undefined;
  const currentCountry = currentMeta
    ? countryById.get(currentMeta.country)
    : undefined;

  const handleRate = useCallback(
    (rating: Rating) => {
      if (!currentId) return;
      review(currentId, rating);

      let nextQueue = queue;
      if (rating === 1 && !requeued.has(currentId)) {
        nextQueue = [...queue, currentId];
        setQueue(nextQueue);
        setRequeued((prev) => {
          const copy = new Set(prev);
          copy.add(currentId);
          return copy;
        });
      }

      setCounts((prev) => ({
        good: prev.good + (rating === 3 ? 1 : 0),
        hard: prev.hard + (rating === 2 ? 1 : 0),
        wrong: prev.wrong + (rating === 1 ? 1 : 0),
      }));

      if (idx + 1 >= nextQueue.length) {
        setMode('done');
      } else {
        setIdx((i) => i + 1);
        setFlipped(false);
      }
    },
    [currentId, queue, requeued, idx],
  );

  useEffect(() => {
    if (mode !== 'session') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;

      if (!flipped) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          setFlipped(true);
        }
        return;
      }

      if (e.key === '1') {
        e.preventDefault();
        handleRate(1);
      } else if (e.key === '2') {
        e.preventDefault();
        handleRate(2);
      } else if (e.key === '3') {
        e.preventDefault();
        handleRate(3);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, flipped, handleRate]);

  if (mode === 'setup') {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Lernen"
          subtitle="Karteikarten nach dem Leitner-System wiederholen."
        />

        {filter.countries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Land
            </span>
            {filter.countries.map((id) => {
              const c = countryById.get(id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-2 rounded-full border border-accent bg-teal-50 px-2.5 py-1 text-xs font-medium text-accent dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300"
                >
                  <Flag id={id} />
                  <span>{c?.name ?? id}</span>
                  <button
                    type="button"
                    onClick={() => removeCountry(id)}
                    aria-label={`${c?.name ?? id} entfernen`}
                    className="hover:opacity-75"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        )}

        <FilterBar
          filter={filter}
          onChange={setFilter}
          show={['continents', 'categories', 'difficulties', 'reliabilities']}
        />

        <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {dueCount} fällig
            </span>{' '}
            ·{' '}
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {newCount} neu
            </span>
          </p>

          <button
            type="button"
            disabled={plannedIds.length === 0}
            onClick={startSession}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sitzung starten
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'done') {
    return (
      <div className="max-w-[640px] space-y-6">
        <PageHeader title="Sitzung beendet" />
        <p className="text-base text-zinc-700 dark:text-zinc-300">
          <span className="font-semibold text-accent dark:text-teal-400">
            {counts.good} gut
          </span>{' '}
          ·{' '}
          <span className="font-semibold text-amber-600 dark:text-amber-400">
            {counts.hard} schwer
          </span>{' '}
          ·{' '}
          <span className="font-semibold text-red-600 dark:text-red-400">
            {counts.wrong} falsch
          </span>
        </p>

        <div className="flex flex-wrap gap-3">
          {plannedIds.length > 0 && (
            <button
              type="button"
              onClick={startSession}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800"
            >
              Weiter lernen
            </button>
          )}
          <Link
            to="/"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
          >
            Zur Startseite
          </Link>
        </div>
      </div>
    );
  }

  if (!currentMeta) return null;

  const categoryName =
    categoryById.get(currentMeta.category)?.name ?? currentMeta.category;

  return (
    <div className="mx-auto max-w-[640px] space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span className="tabular-nums font-medium">
            {idx + 1} / {queue.length}
          </span>
          <button
            type="button"
            onClick={() => setMode('setup')}
            className="underline-offset-4 hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
          >
            Abbrechen
          </button>
        </div>
        <ProgressBar value={idx + 1} max={queue.length} label="Fortschritt" />
      </div>

      <article className="space-y-6 rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
        {/* Front */}
        <div className="space-y-4 text-center">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {categoryName}
          </p>

          {currentMeta.visual && (
            <div
              className={
                currentMeta.visual.type === 'bollard'
                  ? 'mx-auto w-20'
                  : 'mx-auto w-full max-w-[280px]'
              }
            >
              <Visual v={currentMeta.visual} />
            </div>
          )}

          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {currentMeta.title}
          </h2>

          {!flipped && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Welches Land?
            </p>
          )}
        </div>

        {/* Flip button or Back */}
        {!flipped ? (
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800"
            >
              Aufdecken (Leertaste)
            </button>
          </div>
        ) : (
          <div className="space-y-5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2.5">
              <Flag id={currentMeta.country} className="text-lg" />
              <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {currentCountry?.name ?? currentMeta.country}
              </span>
              {currentMeta.region && (
                <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {currentMeta.region}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {currentMeta.text}
            </p>

            {currentMeta.mnemonic && (
              <p className="rounded-r border-l-2 border-accent bg-accent-50/70 px-3 py-2 text-sm text-zinc-800 dark:bg-accent-800/20 dark:text-zinc-200">
                <span className="font-medium text-accent dark:text-teal-400">
                  Merksatz:{' '}
                </span>
                {currentMeta.mnemonic}
              </p>
            )}

            {currentMeta.confusions && currentMeta.confusions.length > 0 && (
              <div className="border-t border-zinc-100 pt-3 dark:border-zinc-900">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Verwechslung:
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {currentMeta.confusions.map((cf) => {
                    const target = countryById.get(cf.country);
                    return (
                      <li
                        key={cf.country}
                        className="flex flex-wrap items-baseline gap-x-2 text-sm text-zinc-700 dark:text-zinc-300"
                      >
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
                          <Flag id={cf.country} />
                          <span>{target?.name ?? cf.country}</span>
                        </span>
                        <span className="text-zinc-600 dark:text-zinc-400">
                          {cf.hint}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleRate(1)}
                className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:border-red-900/70 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                1 Falsch
              </button>
              <button
                type="button"
                onClick={() => handleRate(2)}
                className="rounded-lg border border-amber-300 px-3 py-2 text-sm font-medium text-amber-700 transition-colors duration-150 hover:bg-amber-50 dark:border-amber-900/70 dark:text-amber-400 dark:hover:bg-amber-950/40"
              >
                2 Schwer
              </button>
              <button
                type="button"
                onClick={() => handleRate(3)}
                className="rounded-lg border border-accent px-3 py-2 text-sm font-medium text-accent transition-colors duration-150 hover:bg-teal-50 dark:border-teal-600 dark:text-teal-300 dark:hover:bg-teal-950/40"
              >
                3 Gut
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
