import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { cardMetaIds, countryById, learningPath, lessons, metaById } from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { currentNode, DAILY_GOAL, EXAM_SIZE, lessonKnown, mistakesLesson, type Lesson } from '../lib/lessons.ts';
import { streak, todayXp } from '../lib/store.ts';
import { useProgress } from '../lib/useStore.ts';
import { DIFFICULTY_LABEL } from '../types.ts';
import { SKIP_KEY, skipPlacement } from './Einstufung.tsx';

// zigzag like a winding trail
const OFFSETS = [0, 52, 78, 52, 0, -52, -78, -52];

type NodeState = 'done' | 'known' | 'current' | 'next';

function readSkipped(): boolean {
  try {
    return localStorage.getItem(SKIP_KEY) === '1';
  } catch {
    return false;
  }
}

function NodeIcon({ lesson, state }: { lesson: Lesson; state: NodeState }) {
  if (lesson.kind === 'land') {
    return <Flag id={lesson.group} className={`text-[26px] ${state === 'next' ? 'opacity-50 grayscale' : ''}`} />;
  }
  if (lesson.kind === 'pruefung') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 10a8 5 0 0 1 16 0v9H4z" />
        <path d="M4 12h16M11 11h2v3h-2z" />
      </svg>
    );
  }
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="9" cy="12" r="5.5" />
      <circle cx="15" cy="12" r="5.5" />
    </svg>
  );
}

const NODE_STYLE: Record<NodeState, string> = {
  done: 'bg-accent text-white shadow-[0_6px_0_0_#0b4f4a]',
  known: 'bg-teal-500 text-white shadow-[0_6px_0_0_#0f766e] dark:bg-teal-700 dark:shadow-[0_6px_0_0_#134e4a]',
  current: 'bg-accent text-white shadow-[0_6px_0_0_#0b4f4a]',
  next: 'bg-zinc-200 text-zinc-400 shadow-[0_6px_0_0_#d4d4d8] dark:bg-zinc-800 dark:text-zinc-500 dark:shadow-[0_6px_0_0_#27272a]',
};

export default function LernenStart() {
  const progress = useProgress();
  const [skipped, setSkipped] = useState(readSkipped);
  const [open, setOpen] = useState<string | null>(null);
  const currentRef = useRef<HTMLDivElement | null>(null);
  const day = today();

  useEffect(() => {
    document.title = 'Metawissen';
  }, []);

  const known = useMemo(
    () => new Set(lessons.filter((l) => lessonKnown(l, progress.placement, metaById, countryById)).map((l) => l.id)),
    [progress.placement],
  );
  const current = useMemo(
    () => currentNode(learningPath, progress.lessons, (l) => known.has(l.id)),
    [progress.lessons, known],
  );
  const mistakes = useMemo(() => mistakesLesson(progress.wrong, cardMetaIds), [progress.wrong]);

  useEffect(() => {
    const el = currentRef.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight * 0.7) el.scrollIntoView({ block: 'center' });
  }, []);

  const xp = todayXp(progress, day);
  const days = streak(progress.days, day);
  const dailyScore = progress.daily[day];

  const stateOf = (l: Lesson): NodeState =>
    l.id === current?.id ? 'current' : (progress.lessons[l.id]?.done ?? 0) > 0 ? 'done' : known.has(l.id) ? 'known' : 'next';

  return (
    <div className="mx-auto max-w-[520px] space-y-6">
      {/* streak + daily goal */}
      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-center gap-1.5" title="Serie">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" className={days > 0 ? 'text-orange-500' : 'text-zinc-300 dark:text-zinc-700'} aria-hidden="true">
            <path d="M12 2c1.2 3.8 6 6 6 11.5a6 6 0 0 1-12 0c0-2.4 1.2-4.2 2.4-5.4.4 1.9 1.4 3.1 2.6 3.4C10.3 8.6 11 5.5 12 2Z" />
          </svg>
          <span className="text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-100">{days}</span>
          <span className="sr-only">Tage Serie</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-orange-400 transition-all duration-300" style={{ width: `${Math.min(100, (xp / DAILY_GOAL) * 100)}%` }} />
          </div>
        </div>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
          {xp}/{DAILY_GOAL} XP
        </span>
      </div>

      {!progress.placement && !skipped && (
        <div className="rounded-2xl border-2 border-teal-200 p-5 dark:border-teal-900">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Wie gut bist du?</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">15 Fotos, 3 Minuten. Was du schon kannst, wird im Pfad abgehakt.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/einstufung" className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-800">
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

      {/* daily lesson and mistakes: the only other choices */}
      <div className={`grid gap-3 ${mistakes ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <Link
          to={dailyScore === undefined ? '/tageslektion' : '/rangliste'}
          className="rounded-2xl border-2 border-orange-300 bg-orange-50 px-4 py-3 transition-colors duration-150 hover:border-orange-400 dark:border-orange-900 dark:bg-orange-950/30 dark:hover:border-orange-700"
        >
          <p className="text-xs font-bold tracking-wide text-orange-700 uppercase dark:text-orange-300">Tageslektion</p>
          <p className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {dailyScore === undefined ? '10 Fragen für alle' : `Heute ${dailyScore}/10 · Rangliste`}
          </p>
        </Link>
        {mistakes && (
          <Link
            to="/lektion/fehler"
            className="rounded-2xl border-2 border-red-200 bg-red-50 px-4 py-3 transition-colors duration-150 hover:border-red-300 dark:border-red-900 dark:bg-red-950/30 dark:hover:border-red-700"
          >
            <p className="text-xs font-bold tracking-wide text-red-700 uppercase dark:text-red-300">Fehler</p>
            <p className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{mistakes.metaIds.length} wiederholen</p>
          </Link>
        )}
      </div>

      {progress.placement && (
        <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
          Stufe: {DIFFICULTY_LABEL[progress.placement.level]} ·{' '}
          <Link to="/einstufung" className="font-medium text-accent hover:underline dark:text-teal-400">
            Test wiederholen
          </Link>
        </p>
      )}

      {/* the path */}
      {learningPath.map((section) => (
        <div key={section.number} className="space-y-8">
          {section.number > 1 && (
            <div className="flex items-center gap-3 pt-6 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              Abschnitt {section.number} · {section.title}
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            </div>
          )}
          {section.units.map((pu) => (
            <section key={pu.unit.id} className="space-y-7">
              <div className="rounded-2xl bg-accent px-5 py-4 text-white shadow-[0_5px_0_0_#0b4f4a]">
                <p className="text-xs font-semibold text-teal-100">
                  Abschnitt {section.number} · Einheit {pu.number}
                </p>
                <h2 className="mt-0.5 text-xl font-bold">{pu.unit.name}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {pu.unit.countries.map((c) => (
                    <Flag key={c} id={c} className="text-base" />
                  ))}
                </div>
              </div>

              <ol className="flex flex-col items-center gap-6 pb-2">
                {pu.nodes.map((l, i) => {
                  const state = stateOf(l);
                  const isOpen = open === l.id;
                  const size = state === 'current' ? 'h-[76px] w-[76px]' : 'h-16 w-16';
                  return (
                    <li key={l.id} className="flex w-full flex-col items-center">
                      <div
                        ref={state === 'current' ? currentRef : undefined}
                        className="relative flex flex-col items-center"
                        style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)` }}
                      >
                        {state === 'current' && !isOpen && (
                          <span className="mb-2 animate-bounce rounded-xl border-2 border-zinc-200 bg-white px-3 py-1 text-xs font-bold tracking-wide text-accent uppercase dark:border-zinc-700 dark:bg-zinc-900 dark:text-teal-400">
                            Start
                          </span>
                        )}
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-label={l.title}
                          onClick={() => setOpen(isOpen ? null : l.id)}
                          className={`relative flex ${size} items-center justify-center rounded-full transition-transform duration-100 active:translate-y-1 active:shadow-none ${NODE_STYLE[state]} ${
                            state === 'current' ? 'ring-4 ring-teal-200 ring-offset-4 ring-offset-white dark:ring-teal-900 dark:ring-offset-zinc-950' : ''
                          }`}
                        >
                          <NodeIcon lesson={l} state={state} />
                          {(state === 'done' || state === 'known') && (
                            <span className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-white dark:border-zinc-950">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="m5 12 5 5 9-10" />
                              </svg>
                            </span>
                          )}
                        </button>
                      </div>
                      {isOpen && <NodeCard lesson={l} state={state} best={progress.lessons[l.id]?.best} />}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      ))}

      <p className="pt-4 text-center">
        <Link to="/lektionen" className="text-sm font-medium text-zinc-500 hover:text-accent hover:underline dark:text-zinc-400 dark:hover:text-teal-400">
          Alle Lektionen durchsuchen
        </Link>
      </p>
    </div>
  );
}

function NodeCard({ lesson, state, best }: { lesson: Lesson; state: NodeState; best?: number }) {
  const info =
    lesson.kind === 'pruefung'
      ? `${Math.min(EXAM_SIZE, lesson.metaIds.length)} gemischte Fragen aus der Einheit`
      : `${lesson.metaIds.length} Metas · etwa 3 Minuten`;
  const status =
    state === 'done' ? `Geschafft · beste Quote ${best ?? 0} %` : state === 'known' ? 'Kannst du laut Einstufung schon' : null;
  return (
    <div className="mt-4 w-full max-w-[320px] rounded-2xl border-2 border-zinc-200 bg-white p-4 text-center dark:border-zinc-800 dark:bg-zinc-950">
      <p className="text-base font-semibold break-words text-zinc-900 dark:text-zinc-100">{lesson.title}</p>
      <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{info}</p>
      {status && <p className="mt-1 text-xs font-medium text-accent dark:text-teal-400">{status}</p>}
      <Link
        to={`/lektion/${lesson.id}`}
        className="mt-3 block rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_0_#0b4f4a] transition-transform duration-100 hover:bg-accent-800 active:translate-y-1 active:shadow-none"
      >
        {state === 'done' || state === 'known' ? 'Wiederholen' : 'Start'}
      </Link>
    </div>
  );
}
