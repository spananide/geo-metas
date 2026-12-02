import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { FilterBar } from '../components/FilterBar.tsx';
import { Flag } from '../components/Flag.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { Visual } from '../components/visuals/Visual.tsx';
import { countries, countryById, metas } from '../data/index.ts';
import {
  applyFilter,
  filterFromParams,
  filterToParams,
  type Filter,
} from '../lib/filters.ts';
import {
  generateQuiz,
  type Question,
  type QuizType,
} from '../lib/quiz.ts';
import { answer } from '../lib/useStore.ts';

type TypChoice = QuizType | 'gemischt';
type Mode = 'setup' | 'round' | 'result';

interface WrongRecord {
  question: Question;
  chosenLabel: string;
  correctLabel: string;
}

const ALL_TYPES: QuizType[] = [
  'meta-land',
  'land-meta',
  'vorwahl',
  'domain',
  'passt-nicht',
];

const TYPE_OPTIONS: { id: TypChoice; label: string; desc: string }[] = [
  { id: 'meta-land', label: 'Meta → Land', desc: 'Merkmal sehen, Land wählen' },
  { id: 'land-meta', label: 'Land → Meta', desc: 'Land sehen, passendes Merkmal wählen' },
  { id: 'vorwahl', label: 'Vorwahl', desc: 'Telefonvorwahl einem Land zuordnen' },
  { id: 'domain', label: 'Domain', desc: 'Länderdomain (.xy) zuordnen' },
  { id: 'passt-nicht', label: 'Welches passt nicht?', desc: 'Ausreißer unter vier Ländern finden' },
  { id: 'gemischt', label: 'Gemischt', desc: 'Alle fünf Fragetypen gemischt' },
];

const COUNTS = [10, 20, 30] as const;

function parseTyp(raw: string | null): TypChoice {
  if (raw === 'gemischt') return 'gemischt';
  if (ALL_TYPES.includes(raw as QuizType)) return raw as QuizType;
  return 'gemischt';
}

function parseCount(raw: string | null): number {
  const n = Number(raw);
  return COUNTS.includes(n as (typeof COUNTS)[number]) ? n : 10;
}

function answerKeyForQuestion(q: Question): string {
  switch (q.type) {
    case 'meta-land':
      return q.metaId ?? '';
    case 'land-meta':
      return q.options[q.answer]?.id ?? '';
    case 'vorwahl':
    case 'domain':
      return `${q.type}:${q.countryId ?? ''}`;
    case 'passt-nicht':
      return `passt-nicht:${q.options[q.answer]?.id ?? ''}`;
  }
}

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

function buildQuizQuestions(
  typ: TypChoice,
  count: number,
  filter: Filter,
): Question[] {
  const pool = applyFilter(metas, countryById, filter);
  const chosenTypes = typ === 'gemischt' ? ALL_TYPES : [typ];
  return generateQuiz({
    types: chosenTypes,
    count,
    metas: pool,
    countries,
    allMetas: metas,
    rng: Math.random,
  });
}

export default function Quiz() {
  const [searchParams, setSearchParams] = useSearchParams();

  const typ = parseTyp(searchParams.get('typ'));
  const count = parseCount(searchParams.get('n'));
  const filter = useMemo(() => filterFromParams(searchParams), [searchParams]);

  const metaById = useMemo(() => new Map(metas.map((m) => [m.id, m])), []);

  const [initialQuiz] = useState<{
    mode: Mode;
    questions: Question[];
    emptyError: boolean;
  }>(() => {
    if (!searchParams.has('start')) {
      return { mode: 'setup', questions: [], emptyError: false };
    }
    const generated = buildQuizQuestions(typ, count, filter);
    if (generated.length === 0) {
      return { mode: 'setup', questions: [], emptyError: true };
    }
    return { mode: 'round', questions: generated, emptyError: false };
  });

  const [mode, setMode] = useState<Mode>(initialQuiz.mode);
  const [questions, setQuestions] = useState<Question[]>(initialQuiz.questions);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongs, setWrongs] = useState<WrongRecord[]>([]);
  const [emptyError, setEmptyError] = useState(initialQuiz.emptyError);

  const updateParams = (patch: {
    typ?: TypChoice;
    n?: number;
    filter?: Filter;
  }) => {
    const f = patch.filter ?? filter;
    const next = filterToParams(f);
    const nextTyp = patch.typ ?? typ;
    const nextN = patch.n ?? count;
    if (nextTyp !== 'gemischt') next.set('typ', nextTyp);
    if (nextN !== 10) next.set('n', String(nextN));
    setSearchParams(next, { replace: true });
    setEmptyError(false);
  };

  const startQuiz = () => {
    const generated = buildQuizQuestions(typ, count, filter);
    if (generated.length === 0) {
      setEmptyError(true);
      setMode('setup');
      return;
    }

    setEmptyError(false);
    setQuestions(generated);
    setIdx(0);
    setSelected(null);
    setCorrectCount(0);
    setWrongs([]);
    setMode('round');
  };

  const currentQuestion = mode === 'round' ? questions[idx] : undefined;

  const chooseOption = useCallback(
    (optionIdx: number) => {
      if (!currentQuestion || selected !== null) return;
      if (optionIdx < 0 || optionIdx >= currentQuestion.options.length) return;

      const isCorrect = optionIdx === currentQuestion.answer;
      setSelected(optionIdx);

      const key = answerKeyForQuestion(currentQuestion);
      if (key) {
        answer(key, isCorrect);
      }

      if (isCorrect) {
        setCorrectCount((c) => c + 1);
      } else {
        setWrongs((prev) => [
          ...prev,
          {
            question: currentQuestion,
            chosenLabel: currentQuestion.options[optionIdx]?.label ?? '',
            correctLabel:
              currentQuestion.options[currentQuestion.answer]?.label ?? '',
          },
        ]);
      }
    },
    [currentQuestion, selected],
  );

  const nextStep = useCallback(() => {
    if (selected === null) return;
    if (idx + 1 >= questions.length) {
      setMode('result');
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  }, [selected, idx, questions.length]);

  useEffect(() => {
    if (mode !== 'round') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;

      if (selected === null) {
        if (e.key >= '1' && e.key <= '4') {
          e.preventDefault();
          chooseOption(Number(e.key) - 1);
        }
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nextStep();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, selected, chooseOption, nextStep]);

  if (mode === 'setup') {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Quiz"
          subtitle="Hinweise, Vorwahlen und Domains im Multiple-Choice-Test prüfen."
        />

        {/* Type choice */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Fragetyp
          </h2>
          <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {TYPE_OPTIONS.map((opt) => {
              const checked = typ === opt.id;
              return (
                <label
                  key={opt.id}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                >
                  <input
                    type="radio"
                    name="quiz-type"
                    value={opt.id}
                    checked={checked}
                    onChange={() => updateParams({ typ: opt.id })}
                    className="h-4 w-4 accent-accent"
                  />
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {opt.label}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {opt.desc}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Count segmented */}
        <section className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-zinc-500 sm:w-28 dark:text-zinc-400">
            Fragen
          </span>
          <div
            role="group"
            aria-label="Anzahl Fragen"
            className="inline-flex rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-800"
          >
            {COUNTS.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={count === c}
                onClick={() => updateParams({ n: c })}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                  count === c
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        <FilterBar
          filter={filter}
          onChange={(nextFilter) => updateParams({ filter: nextFilter })}
          show={['continents', 'categories', 'difficulties', 'reliabilities']}
        />

        {emptyError && (
          <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
            Mit diesen Filtern lassen sich keine Fragen bauen.
          </p>
        )}

        <div>
          <button
            type="button"
            onClick={startQuiz}
            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800"
          >
            Quiz starten
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'result') {
    const pct =
      questions.length > 0
        ? Math.round((correctCount / questions.length) * 100)
        : 0;
    return (
      <div className="max-w-[720px] space-y-8">
        <PageHeader title="Ergebnis" />

        <div className="space-y-1">
          <p className="text-3xl font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-100">
            {correctCount} / {questions.length}
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {pct} % richtig beantwortet
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={startQuiz}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800"
          >
            Nochmal mit gleichen Einstellungen
          </button>
          <button
            type="button"
            onClick={() => setMode('setup')}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
          >
            Neues Quiz
          </button>
        </div>

        {wrongs.length > 0 && (
          <section className="space-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Falsche Antworten ({wrongs.length})
            </h2>
            <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {wrongs.map((w, i) => {
                const qMeta = w.question.metaId
                  ? metaById.get(w.question.metaId)
                  : undefined;
                return (
                  <li key={i} className="space-y-1 py-3.5 text-sm">
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {w.question.prompt}
                      {qMeta ? ` — ${qMeta.title}` : ''}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Deine Antwort:{' '}
                      <span className="text-red-600 dark:text-red-400">
                        {w.chosenLabel}
                      </span>{' '}
                      · Richtig:{' '}
                      <span className="font-medium text-accent dark:text-teal-400">
                        {w.correctLabel}
                      </span>
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {w.question.explain}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (!currentQuestion) return null;

  const qMeta = currentQuestion.metaId
    ? metaById.get(currentQuestion.metaId)
    : undefined;
  const isAnswered = selected !== null;
  const isCorrect = selected === currentQuestion.answer;
  const correctLabel =
    currentQuestion.options[currentQuestion.answer]?.label ?? '';

  return (
    <div className="mx-auto max-w-[720px] space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-medium tabular-nums">
            Frage {idx + 1} von {questions.length}
          </span>
          <button
            type="button"
            onClick={() => setMode('setup')}
            className="underline-offset-4 hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
          >
            Abbrechen
          </button>
        </div>
        <ProgressBar
          value={idx + 1}
          max={questions.length}
          label="Quizfortschritt"
        />
      </div>

      <div className="space-y-6 rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
        <div className="space-y-4">
          <h2 className="flex flex-wrap items-center gap-2.5 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {currentQuestion.type === 'land-meta' &&
              currentQuestion.countryId && (
                <Flag id={currentQuestion.countryId} className="text-xl" />
              )}
            <span>{currentQuestion.prompt}</span>
          </h2>

          {qMeta && (
            <div className="space-y-3 rounded-lg border border-zinc-100 bg-zinc-50/60 p-4 dark:border-zinc-900 dark:bg-zinc-900/40">
              {qMeta.visual && (
                <div
                  className={
                    qMeta.visual.type === 'bollard'
                      ? 'mx-auto w-20'
                      : 'mx-auto w-full max-w-[260px]'
                  }
                >
                  <Visual v={qMeta.visual} />
                </div>
              )}
              <p className="text-center text-base font-medium text-zinc-900 dark:text-zinc-100">
                {qMeta.title}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {currentQuestion.options.map((opt, i) => {
            let btnStyle =
              'border-zinc-200 text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/60';

            if (isAnswered) {
              if (i === currentQuestion.answer) {
                btnStyle =
                  'border-accent bg-teal-50 text-accent dark:border-teal-500 dark:bg-teal-950/40 dark:text-teal-300';
              } else if (i === selected) {
                btnStyle =
                  'border-red-400 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950/40 dark:text-red-300';
              } else {
                btnStyle =
                  'border-zinc-200 text-zinc-400 opacity-50 dark:border-zinc-800 dark:text-zinc-500';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered}
                onClick={() => chooseOption(i)}
                className={`flex items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-sm font-medium transition-colors duration-150 ${btnStyle}`}
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-zinc-200 text-xs text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
                  {i + 1}
                </span>
                <span className="min-w-0 break-words">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="space-y-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div className="space-y-1">
              <p
                className={`text-sm font-semibold ${
                  isCorrect
                    ? 'text-accent dark:text-teal-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {isCorrect
                  ? 'Richtig!'
                  : `Falsch – richtig ist ${correctLabel}.`}
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {currentQuestion.explain}
              </p>
            </div>

            <button
              type="button"
              onClick={nextStep}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-800"
            >
              Weiter (Enter)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
