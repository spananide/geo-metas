import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { countries, metas } from '../data/index.ts';
import { search, type SearchResult } from '../lib/search.ts';
import { Flag } from './Flag.tsx';

function SearchDialogInner({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const prevPathRef = useRef(location.pathname + location.search + location.hash);

  const results = useMemo(() => search(query, countries, metas, 20), [query]);
  const countryResults = useMemo(
    () => results.filter((r) => r.kind === 'country'),
    [results],
  );
  const metaResults = useMemo(
    () => results.filter((r) => r.kind === 'meta'),
    [results],
  );
  const metaById = useMemo(() => new Map(metas.map((m) => [m.id, m])), []);

  useEffect(() => {
    const current = location.pathname + location.search + location.hash;
    if (prevPathRef.current !== current) {
      prevPathRef.current = current;
      onClose();
    }
  }, [location, onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    return () => {
      previousFocus?.focus();
    };
  }, []);

  const openResult = (item: SearchResult) => {
    onClose();
    if (item.kind === 'country') {
      navigate(`/laender/${item.id}`);
    } else {
      const meta = metaById.get(item.id);
      if (meta) {
        navigate(`/laender/${meta.country}#${meta.id}`);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIdx((i) => (i + 1) % results.length);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIdx((i) => (i - 1 + results.length) % results.length);
      }
      return;
    }

    if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      const target = results[activeIdx];
      if (target) openResult(target);
      return;
    }

    if (e.key === 'Tab' && dialogRef.current) {
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'input, button, [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const renderGroup = (
    title: string,
    items: SearchResult[],
    startIndex: number,
  ) => {
    if (items.length === 0) return null;
    return (
      <div className="py-2">
        <div className="px-3 py-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {title}
        </div>
        <ul>
          {items.map((item, idx) => {
            const flatIndex = startIndex + idx;
            const isActive = flatIndex === activeIdx;
            return (
              <li key={`${item.kind}-${item.id}`}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIdx(flatIndex)}
                  onClick={() => openResult(item)}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors duration-150 ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {item.kind === 'country' && <Flag id={item.id} />}
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                    {item.sub}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/40 px-4 pt-16 backdrop-blur-[1px] sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Suche"
      onKeyDown={handleKeyDown}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-xl overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 px-3 dark:border-zinc-800">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="shrink-0 text-zinc-400"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Suchen: Land, +48, .pl, Poller …"
            className="w-full bg-transparent py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-zinc-200 px-1.5 py-0.5 text-xs text-zinc-500 transition-colors duration-150 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Esc
          </button>
        </div>

        <div className="max-h-96 divide-y divide-zinc-100 overflow-y-auto dark:divide-zinc-900">
          {query.trim() === '' ? (
            <p className="px-4 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Nach Ländern, Vorwahlen (+49), Domains (.de) oder Metas suchen.
            </p>
          ) : results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Keine Treffer für „{query}“.
            </p>
          ) : (
            <>
              {renderGroup('Länder', countryResults, 0)}
              {renderGroup('Metas', metaResults, countryResults.length)}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return <SearchDialogInner onClose={onClose} />;
}
