import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { questionMetaId } from '../lib/lessons.ts';
import type { Question } from '../lib/quiz.ts';
import { answer } from '../lib/useStore.ts';
import type { Meta } from '../types.ts';
import { FeedCard } from './FeedCard.tsx';
import { isTypingTarget, QuestionCard } from './QuestionCard.tsx';

export interface LessonResult {
  firstTryCorrect: number;
  total: number;
  ms: number;
}

function TopBar({ onExit, value, max }: { onExit: () => void; value: number; max: number }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onExit}
        aria-label="Lektion abbrechen"
        className="rounded-lg p-1.5 text-zinc-500 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label="Fortschritt"
        className="h-3 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function LessonRunner({
  title,
  intro,
  questions,
  onFinish,
  onExit,
}: {
  title: string;
  intro: Meta[];
  questions: Question[];
  onFinish: (r: LessonResult) => void;
  onExit: () => void;
}) {
  const [card, setCard] = useState(intro.length > 0 ? 0 : -1); // -1 = practising
  const [queue, setQueue] = useState(() => questions.map((q, i) => ({ q, i, retry: false })));
  const [solved, setSolved] = useState(0);
  const [turn, setTurn] = useState(0);
  const firstTry = useRef(new Map<number, boolean>());
  const startedAt = useRef(0);
  const lastCorrect = useRef(false);

  useEffect(() => {
    if (card === -1 && startedAt.current === 0) startedAt.current = Date.now();
  }, [card]);

  const nextCard = () => setCard((c) => (c + 1 >= intro.length ? -1 : c + 1));

  useEffect(() => {
    if (card < 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || isTypingTarget(e.target)) return;
      e.preventDefault();
      nextCard();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-[560px] space-y-3 py-10 text-center">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Für diese Lektion lassen sich gerade keine Fragen bauen.</p>
        <Link to="/" className="text-sm font-medium text-accent hover:underline dark:text-teal-400">
          Zurück zur Übersicht
        </Link>
      </div>
    );
  }

  const exit = () => {
    if (card === -1 && !confirm('Lektion abbrechen?')) return;
    onExit();
  };

  if (card >= 0) {
    const meta = intro[card];
    return (
      <div className="mx-auto max-w-[560px] space-y-5">
        <TopBar onExit={exit} value={0} max={1} />
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 text-sm font-semibold break-words text-zinc-900 dark:text-zinc-100">{title}</p>
          <p className="shrink-0 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            Karte {card + 1} von {intro.length}
          </p>
        </div>
        <FeedCard key={meta.id} meta={meta} hideCountry={false} revealed onReveal={() => {}} />
        <button
          type="button"
          onClick={nextCard}
          className="w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-800"
        >
          {card + 1 >= intro.length ? 'Jetzt üben' : 'Weiter'}
        </button>
      </div>
    );
  }

  const head = queue[0];

  const onAnswer = (correct: boolean) => {
    lastCorrect.current = correct;
    if (!firstTry.current.has(head.i)) {
      firstTry.current.set(head.i, correct);
      answer(questionMetaId(head.q), correct);
    }
  };

  const onNext = () => {
    const rest = queue.slice(1);
    if (lastCorrect.current) setSolved((s) => s + 1);
    const nextQueue = lastCorrect.current ? rest : [...rest, { ...head, retry: true }];
    if (nextQueue.length === 0) {
      onFinish({
        firstTryCorrect: [...firstTry.current.values()].filter(Boolean).length,
        total: questions.length,
        ms: Date.now() - startedAt.current,
      });
      return;
    }
    setQueue(nextQueue);
    setTurn((t) => t + 1);
  };

  return (
    <div className="mx-auto max-w-[640px] space-y-6">
      <TopBar onExit={exit} value={solved} max={questions.length} />
      <QuestionCard key={turn} question={head.q} retry={head.retry} onAnswer={onAnswer} onNext={onNext} />
    </div>
  );
}

export function ResultView({
  xp,
  firstTryCorrect,
  total,
  children,
}: {
  xp: number;
  firstTryCorrect: number;
  total: number;
  children?: ReactNode;
}) {
  const pct = total > 0 ? Math.round((firstTryCorrect / total) * 100) : 0;
  return (
    <div className="mx-auto max-w-[480px] space-y-8 py-6 text-center">
      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Lektion geschafft</p>
        <p className="text-6xl font-bold tracking-tight text-accent tabular-nums dark:text-teal-400">+{xp} XP</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{pct} %</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Trefferquote</p>
        </div>
        <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {firstTryCorrect}/{total}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">beim ersten Versuch</p>
        </div>
      </div>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

export const primaryBtn =
  'block w-full rounded-xl bg-accent px-4 py-3 text-center text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-800';
export const secondaryBtn =
  'block w-full rounded-xl border border-zinc-200 px-4 py-3 text-center text-sm font-semibold text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100';
