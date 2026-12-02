import { useEffect, useState } from 'react';
import { metaById } from '../data/index.ts';
import type { Question } from '../lib/quiz.ts';
import { Flag } from './Flag.tsx';
import { Photo } from './Photo.tsx';
import { Visual } from './visuals/Visual.tsx';

export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;
}

// Parent must remount it per question (key), so `selected` starts empty.
export function QuestionCard({
  question,
  onAnswer,
  onNext,
  retry,
}: {
  question: Question;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  retry?: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const meta = question.type === 'meta-land' && question.metaId ? metaById.get(question.metaId) : undefined;
  const answered = selected !== null;
  const correct = selected === question.answer;

  const choose = (i: number) => {
    if (answered || i < 0 || i >= question.options.length) return;
    setSelected(i);
    onAnswer(i === question.answer);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (!answered && e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        choose(Number(e.key) - 1);
      } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {retry && (
          <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            Nochmal
          </span>
        )}
        <h2 className="flex flex-wrap items-center gap-2.5 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          {question.type === 'land-meta' && question.countryId && <Flag id={question.countryId} className="text-2xl" />}
          <span className="min-w-0 break-words">{question.prompt}</span>
        </h2>
        {meta && (
          <div className="space-y-3">
            {meta.image ? (
              <Photo image={meta.image} alt={meta.title} className="[&_img]:max-h-[42vh]" />
            ) : (
              meta.visual && (
                <div className="flex aspect-[16/9] items-center justify-center rounded-lg bg-zinc-50 p-6 dark:bg-zinc-900">
                  <div className={meta.visual.type === 'bollard' ? 'w-16' : 'w-full max-w-[260px]'}>
                    <Visual v={meta.visual} />
                  </div>
                </div>
              )
            )}
            <p className="text-lg font-medium leading-snug break-words text-zinc-900 dark:text-zinc-100">{meta.title}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {question.options.map((opt, i) => {
          let style =
            'border-zinc-200 bg-white text-zinc-800 hover:border-accent hover:bg-teal-50/50 active:translate-y-px dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-teal-500 dark:hover:bg-teal-950/30';
          if (answered) {
            if (i === question.answer) style = 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-200';
            else if (i === selected) style = 'border-red-500 bg-red-50 text-red-800 dark:border-red-600 dark:bg-red-950/50 dark:text-red-200';
            else style = 'border-zinc-200 text-zinc-400 opacity-60 dark:border-zinc-800 dark:text-zinc-500';
          }
          return (
            <button
              key={opt.id}
              type="button"
              disabled={answered}
              onClick={() => choose(i)}
              className={`flex min-h-[52px] items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left text-[15px] font-medium transition-colors duration-150 ${style}`}
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 text-xs opacity-70">
                {i + 1}
              </span>
              <span className="min-w-0 break-words">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`space-y-3 rounded-xl p-4 ${
            correct ? 'bg-teal-50 dark:bg-teal-950/40' : 'bg-red-50 dark:bg-red-950/40'
          }`}
        >
          <p className={`text-base font-semibold ${correct ? 'text-teal-800 dark:text-teal-300' : 'text-red-700 dark:text-red-300'}`}>
            {correct ? 'Richtig!' : `Falsch – richtig ist ${question.options[question.answer]?.label}.`}
          </p>
          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{question.explain}</p>
          <button
            type="button"
            onClick={onNext}
            className={`w-full rounded-xl px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 ${
              correct ? 'bg-accent hover:bg-accent-800' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            Weiter
          </button>
        </div>
      )}
    </div>
  );
}
