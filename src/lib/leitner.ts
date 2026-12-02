import { addDays } from './dates.ts';

export interface CardState {
  box: 1 | 2 | 3 | 4 | 5;
  due: string;
  reviews: number;
  lapses: number;
  last: string;
}

export const INTERVALS = [0, 1, 3, 7, 21]; // days until due, per box

export type Rating = 1 | 2 | 3; // 1 = falsch, 2 = schwer, 3 = gut

export function review(
  state: CardState | undefined,
  rating: Rating,
  today: string,
): CardState {
  const currentBox = state ? state.box : 1;
  let nextBox: 1 | 2 | 3 | 4 | 5;
  let lapses = state ? state.lapses : 0;

  if (rating === 1) {
    nextBox = 1;
    lapses += 1;
  } else if (rating === 2) {
    nextBox = currentBox;
  } else {
    nextBox = Math.min(5, currentBox + 1) as 1 | 2 | 3 | 4 | 5;
  }

  return {
    box: nextBox,
    due: addDays(today, INTERVALS[nextBox - 1]),
    reviews: (state ? state.reviews : 0) + 1,
    lapses,
    last: today,
  };
}

export function isDue(state: CardState | undefined, today: string): boolean {
  if (!state) return false;
  return state.due <= today;
}

export function buildSession(
  ids: string[],
  cards: Record<string, CardState>,
  today: string,
  maxNew = 20,
): string[] {
  const due: { id: string; due: string; index: number }[] = [];
  const unseen: string[] = [];

  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const card = cards[id];
    if (!card) {
      if (unseen.length < maxNew) {
        unseen.push(id);
      }
    } else if (isDue(card, today)) {
      due.push({ id, due: card.due, index: i });
    }
  }

  due.sort((a, b) => {
    if (a.due < b.due) return -1;
    if (a.due > b.due) return 1;
    return a.index - b.index;
  });

  return [...due.map((d) => d.id), ...unseen];
}
