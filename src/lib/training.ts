// Photo training with spaced repetition: rounds mix due reviews with a few new metas,
// questions are photo -> country (4 flags) or country -> photo (4 photos).
import type { Country, Meta } from '../types.ts';
import { addDays } from './dates.ts';
import { mulberry32, distractorCountries } from './quiz.ts';
import { UNITS, seedFrom } from './lessons.ts';

export interface Card {
  box: number; // 1..5
  due: string; // YYYY-MM-DD
}

// days until the next review, per box (wrong answers drop to box 1 = tomorrow)
export const INTERVALS = [1, 1, 3, 7, 21];
export const LEARNED_BOX = 3;
export const ROUND_SIZE = 15;
export const MAX_NEW = 5;

export function grade(card: Card | undefined, correct: boolean, today: string): Card {
  const box = correct ? Math.min(5, (card?.box ?? 0) + 1) : 1;
  return { box, due: addDays(today, INTERVALS[box - 1]) };
}

export function isLearned(card: Card | undefined): boolean {
  return (card?.box ?? 0) >= LEARNED_BOX;
}

const DIFF_RANK: Record<string, number> = { einsteiger: 0, fortgeschritten: 1, profi: 2 };

// Metas usable for training (need a photo), in learning order: unit by unit, easy first.
export function trainingPool(metas: Meta[]): Meta[] {
  const unitOf = new Map<string, number>();
  UNITS.forEach((u, i) => u.countries.forEach((c) => unitOf.set(c, i)));
  return metas
    .filter((m) => m.image)
    .map((m, i) => ({ m, i }))
    .sort(
      (a, b) =>
        (unitOf.get(a.m.country) ?? 99) - (unitOf.get(b.m.country) ?? 99) ||
        DIFF_RANK[a.m.difficulty] - DIFF_RANK[b.m.difficulty] ||
        a.i - b.i,
    )
    .map(({ m }) => m);
}

export interface RoundItem {
  metaId: string;
  isNew: boolean;
}

// Due cards first (oldest due first), then new metas in pool order, then the weakest seen cards as practice.
export function buildRound(opts: {
  pool: Meta[];
  cards: Record<string, Card>;
  today: string;
  size?: number;
  maxNew?: number;
}): RoundItem[] {
  const { pool, cards, today, size = ROUND_SIZE, maxNew = MAX_NEW } = opts;
  const due = pool
    .filter((m) => cards[m.id] && cards[m.id].due <= today)
    .sort((a, b) => cards[a.id].due.localeCompare(cards[b.id].due));
  const items: RoundItem[] = due.slice(0, size).map((m) => ({ metaId: m.id, isNew: false }));
  const fresh = pool.filter((m) => !cards[m.id]).slice(0, Math.min(maxNew, size - items.length));
  items.push(...fresh.map((m) => ({ metaId: m.id, isNew: true })));
  if (items.length < size) {
    const taken = new Set(items.map((i) => i.metaId));
    const practice = pool
      .filter((m) => cards[m.id] && !taken.has(m.id))
      .sort((a, b) => cards[a.id].box - cards[b.id].box || cards[a.id].due.localeCompare(cards[b.id].due));
    items.push(...practice.slice(0, size - items.length).map((m) => ({ metaId: m.id, isNew: false })));
  }
  return items;
}

export type TrainQuestion =
  | { kind: 'foto-land'; metaId: string; options: string[]; answer: number } // options: country ids
  | { kind: 'land-foto'; metaId: string; country: string; options: string[]; answer: number }; // options: meta ids

function shuffle<T>(items: T[], rng: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeQuestion(
  meta: Meta,
  ctx: { pool: Meta[]; countries: Country[] },
  rng: () => number,
): TrainQuestion | null {
  const countryById = new Map(ctx.countries.map((c) => [c.id, c]));
  const target = countryById.get(meta.country);
  if (!target) return null;

  // country -> photo: 3 photos of other countries, same category and continent preferred
  if (rng() < 0.35) {
    const others = shuffle(ctx.pool.filter((m) => m.country !== meta.country), rng);
    const continent = (m: Meta) => countryById.get(m.country)?.continent;
    const score = (m: Meta) => (m.category === meta.category ? 2 : 0) + (continent(m) === target.continent ? 1 : 0);
    const picked: Meta[] = [];
    for (const m of others.sort((a, b) => score(b) - score(a))) {
      if (picked.some((p) => p.country === m.country)) continue;
      picked.push(m);
      if (picked.length === 3) break;
    }
    if (picked.length === 3) {
      const options = shuffle([meta, ...picked], rng).map((m) => m.id);
      return { kind: 'land-foto', metaId: meta.id, country: meta.country, options, answer: options.indexOf(meta.id) };
    }
  }

  const withMetas = new Set(ctx.pool.map((m) => m.country));
  const preferred = (meta.confusions ?? []).map((c) => c.country);
  const distractors = distractorCountries(target, 3, preferred, rng, ctx.countries, withMetas);
  if (distractors.length < 3) return null;
  const options = shuffle([target.id, ...distractors.map((c) => c.id)], rng);
  return { kind: 'foto-land', metaId: meta.id, options, answer: options.indexOf(target.id) };
}

// The same 10 questions for everyone on a given day (leaderboard).
export function dailyTraining(date: string, ctx: { pool: Meta[]; countries: Country[] }): TrainQuestion[] {
  const rng = mulberry32(seedFrom('metas-foto:' + date));
  const qs: TrainQuestion[] = [];
  for (const m of shuffle(ctx.pool, rng)) {
    const q = makeQuestion(m, ctx, rng);
    if (q) qs.push(q);
    if (qs.length === 10) break;
  }
  return qs;
}

export interface UnitProgress {
  id: string;
  name: string;
  countries: string[];
  learned: number;
  total: number;
  due: number;
}

export function unitProgress(pool: Meta[], cards: Record<string, Card>, today: string): UnitProgress[] {
  return UNITS.map((u) => {
    const ids = pool.filter((m) => u.countries.includes(m.country)).map((m) => m.id);
    return {
      id: u.id,
      name: u.name,
      countries: u.countries,
      total: ids.length,
      learned: ids.filter((id) => isLearned(cards[id])).length,
      due: ids.filter((id) => cards[id] && cards[id].due <= today).length,
    };
  }).filter((u) => u.total > 0);
}

export function unitPool(pool: Meta[], unitId: string): Meta[] {
  const unit = UNITS.find((u) => u.id === unitId);
  return unit ? pool.filter((m) => unit.countries.includes(m.country)) : pool;
}
