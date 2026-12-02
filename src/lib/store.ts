import { addDays, today as todayStr } from './dates.ts';
import type { LessonStats, Placement } from './lessons.ts';
import { grade, isLearned, type Card } from './training.ts';

export interface Progress {
  v: 2;
  answers: Record<string, { r: number; w: number }>;
  days: string[];
  lessons: Record<string, LessonStats>;
  xp: Record<string, number>;
  wrong: string[];
  placement: Placement | null;
  daily: Record<string, number>;
  cards: Record<string, Card>; // spaced repetition per meta
}

interface ProgressV1 {
  v: 1;
  cards: Record<string, { box: number }>;
  answers: Record<string, { r: number; w: number }>;
  days: string[];
}

const STORAGE_KEY = 'geo-metas-v2';
const V1_STORAGE_KEY = 'geo-metas-v1';

export function emptyProgress(): Progress {
  return {
    v: 2,
    answers: {},
    days: [],
    lessons: {},
    xp: {},
    wrong: [],
    placement: null,
    daily: {},
    cards: {},
  };
}

function withDay(days: string[], today: string): string[] {
  return days.includes(today) ? days : [...days, today];
}

export function recordAnswer(
  p: Progress,
  key: string,
  correct: boolean,
  today: string,
): Progress {
  const prev = p.answers[key] ?? { r: 0, w: 0 };
  const next = correct
    ? { r: prev.r + 1, w: prev.w }
    : { r: prev.r, w: prev.w + 1 };
  const filteredWrong = p.wrong.filter((k) => k !== key);
  const wrong = correct ? filteredWrong : [...filteredWrong, key].slice(-50);
  return {
    ...p,
    answers: {
      ...p.answers,
      [key]: next,
    },
    days: withDay(p.days, today),
    wrong,
  };
}

// answers before the photo training: right more often than wrong -> review today
function seedCards(answers: Progress['answers'], today: string): Record<string, Card> {
  const cards: Record<string, Card> = {};
  for (const [id, a] of Object.entries(answers)) if (a.r > a.w) cards[id] = { box: 2, due: today };
  return cards;
}

export function gradeCard(p: Progress, id: string, correct: boolean, today: string): Progress {
  return { ...p, cards: { ...p.cards, [id]: grade(p.cards[id], correct, today) } };
}

export function startLesson(p: Progress, id: string): Progress {
  if (p.lessons[id]) return p;
  return {
    ...p,
    lessons: {
      ...p.lessons,
      [id]: { done: 0, best: 0 },
    },
  };
}

export function finishLesson(
  p: Progress,
  id: string,
  pct: number,
  xp: number,
  today: string,
): Progress {
  const prev = p.lessons[id] ?? { done: 0, best: 0 };
  return {
    ...p,
    lessons: {
      ...p.lessons,
      [id]: {
        done: prev.done + 1,
        best: Math.max(prev.best, pct),
      },
    },
    xp: {
      ...p.xp,
      [today]: (p.xp[today] ?? 0) + xp,
    },
    days: withDay(p.days, today),
  };
}

export function addXp(p: Progress, xp: number, today: string): Progress {
  return {
    ...p,
    xp: {
      ...p.xp,
      [today]: (p.xp[today] ?? 0) + xp,
    },
    days: withDay(p.days, today),
  };
}

export function setPlacement(p: Progress, placement: Placement, today: string): Progress {
  const cards = { ...p.cards };
  for (const id of placement.known) cards[id] ??= { box: 3, due: today };
  return { ...p, placement, cards };
}

export function recordDaily(
  p: Progress,
  date: string,
  score: number,
  xp: number,
  today: string,
): Progress {
  if (Object.hasOwn(p.daily, date)) return p;
  return {
    ...p,
    daily: {
      ...p.daily,
      [date]: score,
    },
    xp: {
      ...p.xp,
      [today]: (p.xp[today] ?? 0) + xp,
    },
    days: withDay(p.days, today),
  };
}

export function streak(days: string[], today: string): number {
  const daySet = new Set(days);
  const yesterday = addDays(today, -1);
  let cursor = daySet.has(today) ? today : daySet.has(yesterday) ? yesterday : '';
  if (!cursor) return 0;

  let count = 0;
  while (daySet.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function learned(p: Progress, ids: string[]): number {
  let count = 0;
  for (const id of ids) if (isLearned(p.cards[id])) count += 1;
  return count;
}

export function todayXp(p: Progress, today: string): number {
  return p.xp[today] ?? 0;
}

function isPlainObject(data: unknown): data is Record<string, unknown> {
  return typeof data === 'object' && data !== null && !Array.isArray(data);
}

export function isValidProgressV1(data: unknown): data is ProgressV1 {
  if (!isPlainObject(data)) return false;
  return (
    data.v === 1 &&
    isPlainObject(data.cards) &&
    isPlainObject(data.answers) &&
    Array.isArray(data.days)
  );
}

export function isValidProgress(data: unknown): data is Progress {
  if (!isPlainObject(data)) return false;
  return (
    data.v === 2 &&
    isPlainObject(data.answers) &&
    Array.isArray(data.days) &&
    isPlainObject(data.lessons) &&
    isPlainObject(data.xp) &&
    Array.isArray(data.wrong) &&
    (data.placement === null || isPlainObject(data.placement)) &&
    isPlainObject(data.daily)
  );
}

export function migrate(v1: ProgressV1): Progress {
  const answers: Record<string, { r: number; w: number }> = { ...v1.answers };
  for (const [id, card] of Object.entries(v1.cards)) {
    if (card && typeof card.box === 'number' && card.box >= 4 && !answers[id]) {
      answers[id] = { r: 1, w: 0 };
    }
  }
  return {
    ...emptyProgress(),
    answers,
    days: [...v1.days],
  };
}

export function load(storage: Storage | undefined): Progress {
  if (!storage) return emptyProgress();
  try {
    const rawV2 = storage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed: unknown = JSON.parse(rawV2);
      if (isValidProgress(parsed)) return { ...parsed, cards: parsed.cards ?? seedCards(parsed.answers, todayStr()) };
    }
  } catch {
    // ignore storage or parse errors and fall back to v1
  }
  try {
    const rawV1 = storage.getItem(V1_STORAGE_KEY);
    if (rawV1) {
      const parsed: unknown = JSON.parse(rawV1);
      if (isValidProgressV1(parsed)) {
        const p = migrate(parsed);
        return { ...p, cards: seedCards(p.answers, todayStr()) };
      }
    }
  } catch {
    // ignore storage or parse errors
  }
  return emptyProgress();
}

export function save(storage: Storage | undefined, p: Progress): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore storage quota or availability errors
  }
}
