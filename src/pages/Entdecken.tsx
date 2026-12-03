import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { FeedCard } from '../components/FeedCard.tsx';
import { categories, countryById, metas } from '../data/index.ts';
import { applyFilter, filterFromParams, filterToParams } from '../lib/filters.ts';
import { CONTINENT_LABEL, type Continent, type Meta } from '../types.ts';

const CONTINENTS: Continent[] = ['europa', 'amerika', 'asien', 'ozeanien', 'afrika'];
const HIDE_STORAGE_KEY = 'geo-metas-hide';
const CHUNK_SIZE = 12;

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildFeedOrder(allMetas: Meta[]): Meta[] {
  const withImage = shuffle(allMetas.filter((m) => Boolean(m.image)));
  const withoutImage = shuffle(allMetas.filter((m) => !m.image));
  const ordered: Meta[] = [];
  let i = 0;
  let j = 0;

  while (i < withImage.length && j < withoutImage.length) {
    for (let k = 0; k < 3 && i < withImage.length; k++) {
      ordered.push(withImage[i++]);
    }
    if (j < withoutImage.length) {
      ordered.push(withoutImage[j++]);
    }
  }

  while (i < withImage.length) ordered.push(withImage[i++]);
  while (j < withoutImage.length) ordered.push(withoutImage[j++]);

  return ordered;
}

let cachedFeedOrder: Meta[] | null = null;

function getFeedOrder(): Meta[] {
  if (!cachedFeedOrder) {
    cachedFeedOrder = buildFeedOrder(metas);
  }
  return cachedFeedOrder;
}

function readHidePreference(): boolean {
  try {
    return localStorage.getItem(HIDE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export default function Entdecken() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orderedMetas, setOrderedMetas] = useState<Meta[]>(getFeedOrder);
  const [hideCountry, setHideCountry] = useState<boolean>(readHidePreference);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const [visibleCount, setVisibleCount] = useState<number>(CHUNK_SIZE);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.title = 'Entdecken · Metawissen';
  }, []);

  const filter = useMemo(() => filterFromParams(searchParams), [searchParams]);
  const activeContinent = filter.continents[0] ?? '';
  const activeCategory = filter.categories[0] ?? '';

  const filteredMetas = useMemo(
    () => applyFilter(orderedMetas, countryById, filter),
    [orderedMetas, filter],
  );

  const visibleMetas = useMemo(
    () => filteredMetas.slice(0, visibleCount),
    [filteredMetas, visibleCount],
  );

  const hasMore = visibleCount < filteredMetas.length;

  useEffect(() => {
    if (!hasMore) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => prev + CHUNK_SIZE);
        }
      },
      { rootMargin: '300px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, visibleCount, filteredMetas.length]);

  const selectContinent = (continent: string) => {
    const nextContinents =
      !continent || activeContinent === continent ? [] : [continent];
    setSearchParams(
      filterToParams({ ...filter, continents: nextContinents }),
      { replace: true },
    );
    setVisibleCount(CHUNK_SIZE);
  };

  const selectCategory = (category: string) => {
    setSearchParams(
      filterToParams({ ...filter, categories: category ? [category] : [] }),
      { replace: true },
    );
    setVisibleCount(CHUNK_SIZE);
  };

  const toggleHideCountry = () => {
    setHideCountry((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(HIDE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      if (next) {
        setRevealedIds(new Set());
      }
      return next;
    });
  };

  const revealCard = (id: string) => {
    setRevealedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const reshuffle = () => {
    const nextOrder = buildFeedOrder(metas);
    cachedFeedOrder = nextOrder;
    setOrderedMetas(nextOrder);
    setVisibleCount(CHUNK_SIZE);
    setRevealedIds(new Set());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[28px] leading-tight font-bold text-zinc-900 md:text-[32px]">
          {categories.find((c) => c.id === activeCategory)?.name ?? 'Alle Metas'}
        </h1>
        <p className="mt-2 max-w-[70ch] text-[15px] text-zinc-600">
          {categories.find((c) => c.id === activeCategory)?.description ?? 'Metas durchscrollen. Land verdecken, um dich zu testen.'}
        </p>
      </header>

      <div className="sticky top-[56px] z-20 -mx-4 border-b-2 border-asphalt bg-concrete/95 px-4 py-3 backdrop-blur md:top-0 md:-mx-6 md:px-6 dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Kontinent filtern"
            className="flex min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0"
          >
            <button
              type="button"
              aria-pressed={activeContinent === ''}
              onClick={() => selectContinent('')}
              className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                activeContinent === ''
                  ? 'border-accent bg-teal-50 text-accent dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300'
                  : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
              }`}
            >
              Alle
            </button>
            {CONTINENTS.map((c) => {
              const active = activeContinent === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectContinent(c)}
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'border-accent bg-teal-50 text-accent dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300'
                      : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
                  }`}
                >
                  {CONTINENT_LABEL[c]}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
            <select
              aria-label="Kategorie"
              value={activeCategory}
              onChange={(e) => selectCategory(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 focus:border-accent focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700"
            >
              <option value="">Alle Kategorien</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              role="switch"
              aria-checked={hideCountry}
              onClick={toggleHideCountry}
              className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150 ${
                  hideCountry ? 'bg-accent' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform duration-150 ${
                    hideCountry ? 'translate-x-[18px]' : 'translate-x-[3px]'
                  }`}
                />
              </span>
              <span>Land verdecken</span>
            </button>
          </div>
        </div>
      </div>

      {filteredMetas.length === 0 ? (
        <div className="mx-auto max-w-[560px] rounded-xl border border-zinc-200 p-8 text-center dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Für diese Auswahl gibt es noch keine Metas.
          </p>
          <Link
            to="/entdecken"
            onClick={() => setVisibleCount(CHUNK_SIZE)}
            className="mt-3 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline dark:text-teal-400"
          >
            Filter zurücksetzen
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleMetas.map((meta) => (
            <FeedCard
              key={meta.id}
              meta={meta}
              hideCountry={hideCountry}
              revealed={revealedIds.has(meta.id)}
              onReveal={() => revealCard(meta.id)}
            />
          ))}

          {hasMore ? (
            <div ref={sentinelRef} className="h-4" aria-hidden="true" />
          ) : (
            <div className="flex flex-col items-center gap-3 pt-2 pb-4 text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Das waren alle {filteredMetas.length} Metas.
              </p>
              <button
                type="button"
                onClick={reshuffle}
                className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-accent hover:text-accent dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-teal-400 dark:hover:text-teal-400"
              >
                Neu mischen
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
