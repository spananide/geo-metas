import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { trainPool } from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { DAILY_GOAL } from '../lib/lessons.ts';
import { streak, todayXp } from '../lib/store.ts';
import { buildRound, unitProgress } from '../lib/training.ts';
import { useProgress } from '../lib/useStore.ts';
import { SKIP_KEY, skipPlacement } from './Einstufung.tsx';

function readSkipped(): boolean {
  try {
    return localStorage.getItem(SKIP_KEY) === '1';
  } catch {
    return false;
  }
}

export default function LernenStart() {
  const progress = useProgress();
  const [skipped, setSkipped] = useState(readSkipped);
  const day = today();

  useEffect(() => {
    document.title = 'Metawissen';
  }, []);

  const round = useMemo(() => buildRound({ pool: trainPool, cards: progress.cards, today: day }), [progress.cards, day]);
  const units = useMemo(() => unitProgress(trainPool, progress.cards, day), [progress.cards, day]);
  const due = round.filter((r) => !r.isNew && progress.cards[r.metaId].due <= day).length;
  const fresh = round.filter((r) => r.isNew).length;
  const learnedTotal = units.reduce((n, u) => n + u.learned, 0);

  const xp = todayXp(progress, day);
  const days = streak(progress.days, day);
  const dailyScore = progress.daily[day];

  return (
    <div className="mx-auto max-w-[560px] space-y-6">
      {/* streak + daily goal */}
      <div className="flex items-center gap-4 rounded-2xl border-2 border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-center gap-1.5" title="Serie">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" className={days > 0 ? 'text-orange-500' : 'text-zinc-300 dark:text-zinc-700'} aria-hidden="true">
            <path d="M12 2c1.2 3.8 6 6 6 11.5a6 6 0 0 1-12 0c0-2.4 1.2-4.2 2.4-5.4.4 1.9 1.4 3.1 2.6 3.4C10.3 8.6 11 5.5 12 2Z" />
          </svg>
          <span className="text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-100">{days}</span>
          <span className="sr-only">Tage Serie</span>
        </div>
        <div className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div className="h-full rounded-full bg-orange-400 transition-all duration-300" style={{ width: `${Math.min(100, (xp / DAILY_GOAL) * 100)}%` }} />
        </div>
        <span className="shrink-0 text-sm font-bold tabular-nums text-zinc-700 dark:text-zinc-300">
          {xp}/{DAILY_GOAL} XP
        </span>
      </div>

      {!progress.placement && !skipped && (
        <div className="rounded-2xl border-2 border-teal-200 p-5 dark:border-teal-900">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Wie gut bist du?</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">15 Fotos, 3 Minuten. Was du schon kannst, überspringt das Training.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/einstufung" className="rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white hover:bg-accent-800">
              Einstufungstest
            </Link>
            <button
              type="button"
              onClick={() => {
                skipPlacement();
                setSkipped(true);
              }}
              className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Bei null anfangen
            </button>
          </div>
        </div>
      )}

      {/* the one main action */}
      <Link
        to="/training"
        className="group block rounded-3xl bg-accent p-6 text-white shadow-[0_6px_0_0_#0b4f4a] transition-transform duration-100 active:translate-y-1.5 active:shadow-none"
      >
        <p className="text-xs font-bold tracking-wide text-teal-100 uppercase">Training</p>
        <p className="mt-1 text-2xl font-bold">{due > 0 ? `${due} zum Wiederholen` : fresh > 0 ? `${fresh} neue Metas` : 'Weiter üben'}</p>
        <p className="mt-1 text-sm text-teal-100">
          {due > 0 && fresh > 0 ? `dazu ${fresh} neue · ` : ''}etwa 3 Minuten · {learnedTotal} von {trainPool.length} gelernt
        </p>
        <span className="mt-5 inline-block rounded-2xl bg-white px-7 py-3 text-base font-bold text-accent shadow-[0_4px_0_0_rgba(0,0,0,0.15)]">
          Start
        </span>
      </Link>

      <Link
        to="/kartenspiel"
        className="flex items-center justify-between gap-3 rounded-2xl border-2 border-sky-300 bg-sky-50 px-5 py-4 transition-colors duration-150 hover:border-sky-400 dark:border-sky-900 dark:bg-sky-950/30 dark:hover:border-sky-700"
      >
        <div>
          <p className="text-xs font-bold tracking-wide text-sky-700 uppercase dark:text-sky-300">Kartenspiel</p>
          <p className="mt-0.5 font-bold text-zinc-900 dark:text-zinc-100">5 Fotos: tippe auf die Karte, wo das ist</p>
        </div>
        <span aria-hidden="true" className="text-xl text-sky-600 dark:text-sky-400">→</span>
      </Link>

      <Link
        to={dailyScore === undefined ? '/tageslektion' : '/rangliste'}
        className="flex items-center justify-between gap-3 rounded-2xl border-2 border-orange-300 bg-orange-50 px-5 py-4 transition-colors duration-150 hover:border-orange-400 dark:border-orange-900 dark:bg-orange-950/30 dark:hover:border-orange-700"
      >
        <div>
          <p className="text-xs font-bold tracking-wide text-orange-700 uppercase dark:text-orange-300">Tageslektion</p>
          <p className="mt-0.5 font-bold text-zinc-900 dark:text-zinc-100">
            {dailyScore === undefined ? '10 Fotos, für alle gleich' : `Heute ${dailyScore}/10 · Rangliste`}
          </p>
        </div>
        <span aria-hidden="true" className="text-xl text-orange-600 dark:text-orange-400">→</span>
      </Link>

      {/* progress per region; a tap trains just that region */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Deine Regionen</h2>
        <ul className="space-y-2">
          {units.map((u) => (
            <li key={u.id}>
              <Link
                to={`/training?einheit=${u.id}`}
                className="block rounded-2xl border-2 border-zinc-200 px-4 py-3 transition-colors duration-150 hover:border-accent dark:border-zinc-800 dark:hover:border-teal-500"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate font-semibold text-zinc-900 dark:text-zinc-100">{u.name}</span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-zinc-500 dark:text-zinc-400">
                    {u.due > 0 && <span className="mr-2 rounded-full bg-orange-100 px-2 py-0.5 text-orange-700 dark:bg-orange-950 dark:text-orange-300">{u.due} fällig</span>}
                    {u.learned}/{u.total}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(u.learned / u.total) * 100}%` }} />
                  </div>
                  <span className="flex shrink-0 gap-1">
                    {u.countries.slice(0, 5).map((c) => (
                      <Flag key={c} id={c} />
                    ))}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
