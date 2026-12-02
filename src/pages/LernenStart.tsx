import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { LessonRow } from '../components/LessonRow.tsx';
import { categories, cardMetaIds, countries, countryById, lessons, metaById } from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { DAILY_GOAL, forYou, lessonKnown, mistakesLesson, type Lesson } from '../lib/lessons.ts';
import { streak, todayXp } from '../lib/store.ts';
import { useProgress } from '../lib/useStore.ts';
import { CONTINENT_LABEL, DIFFICULTY_LABEL, type Continent } from '../types.ts';
import { SKIP_KEY, skipPlacement } from './Einstufung.tsx';

const TABS = [
  { id: 'fuer-dich', label: 'Für dich' },
  { id: 'laender', label: 'Länder' },
  { id: 'kategorien', label: 'Kategorien' },
  { id: 'regionen', label: 'Regionen' },
  { id: 'fehler', label: 'Fehler' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const CONTINENTS: Continent[] = ['europa', 'amerika', 'asien', 'afrika', 'ozeanien'];

function readSkipped(): boolean {
  try {
    return localStorage.getItem(SKIP_KEY) === '1';
  } catch {
    return false;
  }
}

const chip = (active: boolean) =>
  `shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150 ${
    active
      ? 'border-accent bg-teal-50 text-accent dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300'
      : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
  }`;

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
      <div className="grid gap-2 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function LernenStart() {
  const progress = useProgress();
  const [params, setParams] = useSearchParams();
  const [skipped, setSkipped] = useState(readSkipped);
  const [query, setQuery] = useState('');
  const day = today();
  const tab: TabId = TABS.some((t) => t.id === params.get('tab')) ? (params.get('tab') as TabId) : 'fuer-dich';
  const continent = (params.get('k') ?? '') as Continent | '';

  useEffect(() => {
    document.title = 'Metawissen';
  }, []);

  const mistakes = useMemo(() => mistakesLesson(progress.wrong, cardMetaIds), [progress.wrong]);
  const suggestions = useMemo(
    () =>
      forYou({ lessons, stats: progress.lessons, placement: progress.placement, mistakes, metaById, countryById }),
    [progress.lessons, progress.placement, mistakes],
  );
  const known = useMemo(
    () => new Set(lessons.filter((l) => lessonKnown(l, progress.placement, metaById, countryById)).map((l) => l.id)),
    [progress.placement],
  );

  const xp = todayXp(progress, day);
  const days = streak(progress.days, day);
  const next = suggestions[0];
  const dailyScore = progress.daily[day];

  const setParam = (key: string, value: string) => {
    const nextParams = new URLSearchParams(params);
    if (value) nextParams.set(key, value);
    else nextParams.delete(key);
    setParams(nextParams, { replace: true });
  };

  const row = (l: Lesson, extra?: ReactNode) => (
    <LessonRow key={l.id} lesson={l} stats={progress.lessons[l.id]} known={known.has(l.id)} extra={extra} />
  );

  return (
    <div className="space-y-8">
      {/* streak + daily goal */}
      <div className="grid grid-cols-[auto_1fr] gap-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={days > 0 ? 'text-orange-500' : 'text-zinc-300 dark:text-zinc-700'} aria-hidden="true">
            <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.6 1.2 2.6 2.2 2.8C10.5 9 11 6 12 3Z" />
          </svg>
          <div>
            <p className="text-lg leading-none font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{days}</p>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{days === 1 ? 'Tag Serie' : 'Tage Serie'}</p>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <span className="tabular-nums">{xp}</span>
              <span className="font-normal text-zinc-500 dark:text-zinc-400"> / {DAILY_GOAL} XP heute</span>
            </p>
            {xp >= DAILY_GOAL && <span className="text-xs font-medium text-accent dark:text-teal-400">geschafft</span>}
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-orange-400 transition-all duration-300" style={{ width: `${Math.min(100, (xp / DAILY_GOAL) * 100)}%` }} />
          </div>
        </div>
      </div>

      {/* placement */}
      {!progress.placement && !skipped ? (
        <div className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Wie gut bist du?</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            15 Fotos, 3 Minuten. Danach weißt du, wo du stehst, und bekommst passende Lektionen.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/einstufung" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-800">
              Einstufungstest
            </Link>
            <button
              type="button"
              onClick={() => {
                skipPlacement();
                setSkipped(true);
              }}
              className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Überspringen
            </button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {progress.placement ? `Stufe: ${DIFFICULTY_LABEL[progress.placement.level]} · ` : ''}
          <Link to="/einstufung" className="font-medium text-accent hover:underline dark:text-teal-400">
            {progress.placement ? 'Test wiederholen' : 'Einstufungstest machen'}
          </Link>
        </p>
      )}

      {/* continue + daily */}
      <div className="grid gap-3 sm:grid-cols-[3fr_2fr]">
        {next && (
          <Link
            to={`/lektion/${next.id}`}
            className="group flex flex-col justify-between gap-5 rounded-2xl bg-accent p-5 text-white transition-colors duration-150 hover:bg-accent-800"
          >
            <div>
              <p className="text-xs font-semibold tracking-wide text-teal-100 uppercase">Weiter</p>
              <p className="mt-1 text-xl leading-snug font-semibold break-words">{next.title}</p>
              <p className="mt-1 text-sm text-teal-100">{next.metaIds.length} Metas · etwa 3 Minuten</p>
            </div>
            <span className="self-start rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-accent shadow-sm transition-transform duration-150 group-hover:translate-x-0.5">
              Los
            </span>
          </Link>
        )}
        <Link
          to={dailyScore === undefined ? '/tageslektion' : '/rangliste'}
          className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-orange-300 bg-orange-50 p-5 transition-colors duration-150 hover:border-orange-400 dark:border-orange-900 dark:bg-orange-950/30 dark:hover:border-orange-700"
        >
          <div>
            <p className="text-xs font-semibold tracking-wide text-orange-700 uppercase dark:text-orange-300">Tageslektion</p>
            <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {dailyScore === undefined ? '10 Fragen, für alle gleich' : `Heute: ${dailyScore}/10`}
            </p>
          </div>
          <p className="text-sm font-medium text-orange-700 dark:text-orange-300">
            {dailyScore === undefined ? 'Spielen und auf die Rangliste' : 'Rangliste ansehen'} →
          </p>
        </Link>
      </div>

      {/* tabs */}
      <div className="space-y-5">
        <div role="tablist" aria-label="Lektionen" className="-mx-4 flex gap-1 overflow-x-auto border-b border-zinc-200 px-4 md:mx-0 md:px-0 dark:border-zinc-800">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setParam('tab', t.id === 'fuer-dich' ? '' : t.id)}
              className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                tab === t.id
                  ? 'border-accent text-accent dark:border-teal-400 dark:text-teal-400'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.label}
              {t.id === 'fehler' && mistakes && (
                <span className="ml-1.5 rounded-full bg-red-100 px-1.5 text-xs text-red-700 dark:bg-red-950 dark:text-red-300">
                  {mistakes.metaIds.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === 'fuer-dich' && <div className="grid gap-2 sm:grid-cols-2">{suggestions.map((l) => row(l))}</div>}

        {tab === 'laender' && (
          <LaenderTab continent={continent} query={query} setQuery={setQuery} setContinent={(c) => setParam('k', c)} row={row} />
        )}

        {tab === 'kategorien' && (
          <div className="space-y-6">
            {categories.map((cat) => {
              const list = lessons.filter((l) => l.kind === 'kategorie' && l.group === cat.id);
              return list.length > 0 && <Section key={cat.id} title={cat.name}>{list.map((l) => row(l))}</Section>;
            })}
          </div>
        )}

        {tab === 'regionen' && (
          <div className="space-y-2">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Ähnliche Länder auseinanderhalten: Die Antworten kommen nur aus der Gruppe.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {lessons
                .filter((l) => l.kind === 'region')
                .map((l) =>
                  row(
                    l,
                    <span className="inline-flex flex-wrap gap-1">
                      {l.pool?.map((c) => <Flag key={c} id={c} />)}
                    </span>,
                  ),
                )}
            </div>
          </div>
        )}

        {tab === 'fehler' &&
          (mistakes ? (
            <div className="grid gap-2 sm:grid-cols-2">{row(mistakes)}</div>
          ) : (
            <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
              Noch keine Fehler. Sobald du etwas falsch hast, landet es hier.
            </p>
          ))}
      </div>
    </div>
  );
}

function LaenderTab({
  continent,
  query,
  setQuery,
  setContinent,
  row,
}: {
  continent: Continent | '';
  query: string;
  setQuery: (q: string) => void;
  setContinent: (c: string) => void;
  row: (l: Lesson) => ReactNode;
}) {
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries
      .filter((c) => (!continent || c.continent === continent) && (!q || c.name.toLowerCase().includes(q)))
      .map((c) => ({ c, list: lessons.filter((l) => l.kind === 'land' && l.group === c.id) }))
      .filter((g) => g.list.length > 0);
  }, [continent, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <button type="button" aria-pressed={!continent} onClick={() => setContinent('')} className={chip(!continent)}>
            Alle
          </button>
          {CONTINENTS.map((c) => (
            <button key={c} type="button" aria-pressed={continent === c} onClick={() => setContinent(continent === c ? '' : c)} className={chip(continent === c)}>
              {CONTINENT_LABEL[c]}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Land suchen"
          aria-label="Land suchen"
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm focus:border-accent focus:outline-none sm:ml-auto sm:w-48 dark:border-zinc-800 dark:bg-zinc-950"
        />
      </div>
      {groups.length === 0 && <p className="text-sm text-zinc-500 dark:text-zinc-400">Kein Land gefunden.</p>}
      {groups.map(({ c, list }) => (
        <Section
          key={c.id}
          title={
            <>
              <Flag id={c.id} /> {c.name}
            </>
          }
        >
          {list.map((l) => row(l))}
        </Section>
      ))}
    </div>
  );
}
