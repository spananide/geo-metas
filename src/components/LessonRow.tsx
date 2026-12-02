import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { lessonStatus, type Lesson, type LessonStats } from '../lib/lessons.ts';

export function LessonRow({
  lesson,
  stats,
  known,
  extra,
}: {
  lesson: Lesson;
  stats?: LessonStats;
  known: boolean;
  extra?: ReactNode;
}) {
  const status = lessonStatus(stats);
  return (
    <Link
      to={`/lektion/${lesson.id}`}
      className="group flex min-h-[52px] items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 transition-colors duration-150 hover:border-accent dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-teal-500"
    >
      <span
        aria-hidden="true"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
          status === 'fertig'
            ? 'border-accent bg-accent text-white dark:border-teal-500 dark:bg-teal-600'
            : status === 'angefangen'
              ? 'border-amber-400 text-amber-600 dark:border-amber-500 dark:text-amber-400'
              : 'border-zinc-300 text-zinc-400 dark:border-zinc-700 dark:text-zinc-500'
        }`}
      >
        {status === 'fertig' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 5 5 9-10" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium break-words text-zinc-900 group-hover:text-accent dark:text-zinc-100 dark:group-hover:text-teal-400">
          {lesson.title}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{lesson.metaIds.length} Metas</span>
          {status === 'angefangen' && <span className="text-amber-600 dark:text-amber-400">angefangen</span>}
          {status === 'fertig' && <span className="text-accent dark:text-teal-400">fertig · {stats?.best} %</span>}
          {known && status !== 'fertig' && <span className="text-accent dark:text-teal-400">kannst du schon</span>}
          {extra}
        </span>
      </span>
    </Link>
  );
}
