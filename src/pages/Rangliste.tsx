import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { PageHeader } from '../components/PageHeader.tsx';
import { addDays, today } from '../lib/dates.ts';
import { getName, loadBoard, saveName, validName, type BoardRow } from '../lib/rangliste.ts';
import { useProgress } from '../lib/useStore.ts';

function fmtTime(ms: number): string {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function Rangliste() {
  const progress = useProgress();
  const [offset, setOffset] = useState(0);
  const [name, setName] = useState(getName);
  const [draft, setDraft] = useState<string | null>(null);
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  const [error, setError] = useState(false);
  const day = addDays(today(), offset);
  const playedToday = progress.daily[today()] !== undefined;

  useEffect(() => {
    document.title = 'Rangliste · Metawissen';
  }, []);

  useEffect(() => {
    let alive = true;
    setRows(null);
    setError(false);
    loadBoard(day, name).then(
      (r) => alive && setRows(r),
      () => alive && setError(true),
    );
    return () => {
      alive = false;
    };
  }, [day, name]);

  const onRename = (e: FormEvent) => {
    e.preventDefault();
    const n = validName(draft ?? '');
    if (!n) return;
    saveName(n);
    setName(n);
    setDraft(null);
  };

  return (
    <div className="mx-auto max-w-[640px]">
      <PageHeader title="Rangliste" subtitle="Tageslektion: jeden Tag 10 gleiche Fragen für alle." />

      {!playedToday && (
        <Link
          to="/tageslektion"
          className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-accent px-4 py-3.5 text-white transition-colors duration-150 hover:bg-accent-800"
        >
          <span className="text-sm font-semibold">Heutige Tageslektion spielen</span>
          <span aria-hidden="true">→</span>
        </Link>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Tag" className="inline-flex rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-800">
          {[0, -1].map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={offset === o}
              onClick={() => setOffset(o)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                offset === o
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {o === 0 ? 'Heute' : 'Gestern'}
            </button>
          ))}
        </div>
        {draft === null ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {name ? `Du: ${name}` : 'Noch kein Name'} ·{' '}
            <button type="button" onClick={() => setDraft(name)} className="font-medium text-accent hover:underline dark:text-teal-400">
              {name ? 'Name ändern' : 'Name festlegen'}
            </button>
          </p>
        ) : (
          <form onSubmit={onRename} className="flex gap-2">
            <input
              aria-label="Name"
              autoFocus
              value={draft}
              maxLength={16}
              onChange={(e) => setDraft(e.target.value)}
              className="w-36 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button type="submit" disabled={!validName(draft)} className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">
              Speichern
            </button>
          </form>
        )}
      </div>

      {error ? (
        <p className="rounded-xl border border-zinc-200 p-6 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          Rangliste gerade nicht erreichbar.
        </p>
      ) : rows === null ? (
        <p className="p-6 text-center text-sm text-zinc-500 dark:text-zinc-400">Lädt …</p>
      ) : rows.length === 0 ? (
        <div className="space-y-2 rounded-xl border border-zinc-200 p-6 text-center dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {offset === 0 ? 'Heute hat noch niemand gespielt.' : 'Gestern hat niemand gespielt.'}
          </p>
          {offset === 0 && !playedToday && (
            <Link to="/tageslektion" className="text-sm font-medium text-accent hover:underline dark:text-teal-400">
              Tageslektion spielen
            </Link>
          )}
        </div>
      ) : (
        <ol className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {rows.map((r, i) => (
            <li
              key={r.name}
              className={`flex items-center gap-3 px-4 py-3 text-sm ${r.me ? 'bg-teal-50 dark:bg-teal-950/40' : ''}`}
            >
              <span className="w-6 shrink-0 text-right font-semibold text-zinc-500 tabular-nums dark:text-zinc-400">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-medium text-zinc-900 dark:text-zinc-100">{r.name}</span>
              <span className="shrink-0 font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{r.score}/10</span>
              <span className="w-12 shrink-0 text-right text-zinc-500 tabular-nums dark:text-zinc-400">{fmtTime(r.ms)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
