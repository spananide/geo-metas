import { addDays } from './dates.ts';
import { review, type CardState, type Rating } from './leitner.ts';

export interface Progress {
  v: 1;
  cards: Record<string, CardState>;
  answers: Record<string, { r: number; w: number }>;
  days: string[];
}

const STORAGE_KEY = 'geo-metas-v1';

export function emptyProgress(): Progress {
  return { v: 1, cards: {}, answers: {}, days: [] };
}

export function recordReview(
  p: Progress,
  metaId: string,
  rating: Rating,
  today: string,
): Progress {
  const nextCard = review(p.cards[metaId], rating, today);
  const days = p.days.includes(today) ? p.days : [...p.days, today];
  return {
    ...p,
    cards: {
      ...p.cards,
      [metaId]: nextCard,
    },
    days,
  };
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
  const days = p.days.includes(today) ? p.days : [...p.days, today];
  return {
    ...p,
    answers: {
      ...p.answers,
      [key]: next,
    },
    days,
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

export function learned(p: Progress, metaIds: string[]): number {
  let count = 0;
  for (const id of metaIds) {
    const card = p.cards[id];
    if (card && card.box >= 4) {
      count += 1;
    }
  }
  return count;
}

export function isValidProgress(data: unknown): data is Progress {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const obj = data as Record<string, unknown>;
  return (
    obj.v === 1 &&
    typeof obj.cards === 'object' &&
    obj.cards !== null &&
    !Array.isArray(obj.cards) &&
    typeof obj.answers === 'object' &&
    obj.answers !== null &&
    !Array.isArray(obj.answers) &&
    Array.isArray(obj.days)
  );
}

export function load(storage: Storage | undefined): Progress {
  if (!storage) return emptyProgress();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed: unknown = JSON.parse(raw);
    if (isValidProgress(parsed)) return parsed;
    return emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function save(storage: Storage | undefined, p: Progress): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore storage quota or availability errors
  }
}
