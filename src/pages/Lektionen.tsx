import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { LessonRow } from '../components/LessonRow.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { categories, countries, countryById, lessons, metaById } from '../data/index.ts';
import { lessonKnown, type Lesson } from '../lib/lessons.ts';
import { useProgress } from '../lib/useStore.ts';
import { CONTINENT_LABEL, type Continent } from '../types.ts';

const TABS = [
  { id: 'laender', label: 'Länder' },
  { id: 'kategorien', label: 'Kategorien' },
  { id: 'regionen', label: 'Regionen' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const CONTINENTS: Continent[] = ['europa', 'amerika', 'asien', 'afrika', 'ozeanien'];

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

// Every lesson, for practising something specific. The start page only shows the path.
export default function Lektionen() {
  const progress = useProgress();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const tab: TabId = TABS.some((t) => t.id === params.get('tab')) ? (params.get('tab') as TabId) : 'laender';
  const continent = (params.get('k') ?? '') as Continent | '';

  useEffect(() => {
    document.title = 'Alle Lektionen · Metawissen';
  }, []);

  const known = useMemo(
    () => new Set(lessons.filter((l) => lessonKnown(l, progress.placement, metaById, countryById)).map((l) => l.id)),
    [progress.placement],
  );
  const countryGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries
      .filter((c) => (!continent || c.continent === continent) && (!q || c.name.toLowerCase().includes(q)))
      .map((c) => ({ c, list: lessons.filter((l) => l.kind === 'land' && l.group === c.id) }))
      .filter((g) => g.list.length > 0);
  }, [continent, query]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const row = (l: Lesson, extra?: ReactNode) => (
    <LessonRow key={l.id} lesson={l} stats={progress.lessons[l.id]} known={known.has(l.id)} extra={extra} />
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Alle Lektionen"
        subtitle="Gezielt üben, unabhängig vom Lernpfad."
        actions={
          <Link to="/" className="text-sm font-medium text-accent hover:underline dark:text-teal-400">
            ← Zum Lernpfad
          </Link>
        }
      />

      <div role="tablist" aria-label="Lektionen" className="flex gap-1 border-b border-zinc-200 dark:border-zinc-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setParam('tab', t.id === 'laender' ? '' : t.id)}
            className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
              tab === t.id
                ? 'border-accent text-accent dark:border-teal-400 dark:text-teal-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'laender' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <button type="button" aria-pressed={!continent} onClick={() => setParam('k', '')} className={chip(!continent)}>
                Alle
              </button>
              {CONTINENTS.map((c) => (
                <button key={c} type="button" aria-pressed={continent === c} onClick={() => setParam('k', continent === c ? '' : c)} className={chip(continent === c)}>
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
          {countryGroups.length === 0 && <p className="text-sm text-zinc-500 dark:text-zinc-400">Kein Land gefunden.</p>}
          {countryGroups.map(({ c, list }) => (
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
              .map((l) => row(l, <span className="inline-flex flex-wrap gap-1">{l.pool?.map((c) => <Flag key={c} id={c} />)}</span>))}
          </div>
        </div>
      )}
    </div>
  );
}
