import { useRef, useState, type ReactNode } from 'react';
import { metaById } from '../data/index.ts';
import type { TrainQuestion } from '../lib/training.ts';
import { NewMetaCard, TrainCard } from './TrainCard.tsx';

export type Step = { type: 'new'; metaId: string } | { type: 'q'; q: TrainQuestion; retry?: boolean };

export interface RunResult {
  firstTryCorrect: number;
  total: number;
  ms: number;
}

export const primaryBtn =
  'block w-full rounded-2xl bg-accent px-4 py-3.5 text-center text-base font-bold text-white shadow-[0_4px_0_0_#086aae] transition-transform duration-100 hover:bg-accent-800 active:translate-y-1 active:shadow-none';
export const secondaryBtn =
  'block w-full rounded-2xl border-2 border-zinc-200 px-4 py-3 text-center text-sm font-bold text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100';

function TopBar({ onExit, value, max }: { onExit: () => void; value: number; max: number }) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onExit}
        aria-label="Abbrechen"
        className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label="Fortschritt" className="h-3 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }} />
      </div>
    </div>
  );
}

// Plays a list of steps: new-meta cards and questions; wrong answers come back once more at the end.
export function Runner({
  steps: initial,
  onAnswer,
  onFinish,
  onExit,
}: {
  steps: Step[];
  onAnswer?: (metaId: string, correct: boolean) => void; // first attempt per question only
  onFinish: (r: RunResult) => void;
  onExit: () => void;
}) {
  const [queue, setQueue] = useState(initial);
  const [turn, setTurn] = useState(0);
  const [done, setDone] = useState(0);
  const firstTry = useRef(new Map<string, boolean>());
  const [startedAt] = useState(() => Date.now());
  const last = useRef(false);
  const total = initial.length;

  const head = queue[0];
  const next = (requeue?: Step) => {
    const rest = queue.slice(1);
    const nextQueue = requeue ? [...rest, requeue] : rest;
    if (!requeue) setDone((d) => d + 1);
    if (nextQueue.length === 0) {
      const qs = [...firstTry.current.values()];
      onFinish({ firstTryCorrect: qs.filter(Boolean).length, total: qs.length, ms: Date.now() - startedAt });
      return;
    }
    setQueue(nextQueue);
    setTurn((t) => t + 1);
  };

  const exit = () => {
    if (done === 0 || confirm('Training abbrechen?')) onExit();
  };

  return (
    <div className="mx-auto max-w-[560px] space-y-5">
      <TopBar onExit={exit} value={done} max={total} />
      {head.type === 'new' ? (
        <NewMetaCard key={turn} meta={metaById.get(head.metaId)!} onNext={() => next()} />
      ) : (
        <TrainCard
          key={turn}
          q={head.q}
          retry={head.retry}
          onAnswer={(correct) => {
            last.current = correct;
            if (!firstTry.current.has(head.q.metaId)) {
              firstTry.current.set(head.q.metaId, correct);
              onAnswer?.(head.q.metaId, correct);
            }
          }}
          onNext={() => next(last.current ? undefined : { ...head, retry: true })}
        />
      )}
    </div>
  );
}

export function ResultView({ xp, r, children }: { xp: number; r: RunResult; children?: ReactNode }) {
  const pct = r.total > 0 ? Math.round((r.firstTryCorrect / r.total) * 100) : 0;
  return (
    <div className="mx-auto max-w-[480px] space-y-8 py-6 text-center">
      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Geschafft</p>
        <p className="text-6xl font-bold tracking-tight text-accent tabular-nums dark:text-teal-400">+{xp} XP</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border-2 border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">{pct} %</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Trefferquote</p>
        </div>
        <div className="rounded-2xl border-2 border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
            {r.firstTryCorrect}/{r.total}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">beim ersten Versuch</p>
        </div>
      </div>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}
