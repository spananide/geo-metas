import {
  type Continent,
  type Country,
  type Difficulty,
  type Meta,
} from '../types.ts';
import { generateQuiz, type Question } from './quiz.ts';

export interface Unit {
  id: string;
  name: string;
  countries: string[];
}

export interface Placement {
  date: string;
  score: number;
  total: number;
  level: Difficulty;
  byContinent: Partial<Record<Continent, { r: number; w: number }>>;
  mastered: Partial<Record<Continent, Difficulty>>;
  known: string[];
}

export interface LessonStats {
  done: number;
  best: number;
}

export const DAILY_GOAL = 30;
const DIFFICULTIES: readonly Difficulty[] = ['einsteiger', 'fortgeschritten', 'profi'];

const CONTINENTS: readonly Continent[] = [
  'europa',
  'amerika',
  'asien',
  'afrika',
  'ozeanien',
];

// The learning path: every country belongs to exactly one unit, familiar places first.
export const UNITS: Unit[] = [
  { id: 'alpen', name: 'Deutschland und Alpen', countries: ['de', 'at', 'ch', 'li'] },
  { id: 'benelux', name: 'Frankreich und Benelux', countries: ['fr', 'be', 'nl', 'lu', 'mc'] },
  { id: 'britische-inseln', name: 'Britische Inseln', countries: ['gb', 'ie', 'im', 'je'] },
  { id: 'iberien', name: 'Iberien', countries: ['es', 'pt', 'ad', 'gi'] },
  { id: 'mittelmeer', name: 'Italien und Mittelmeer', countries: ['it', 'gr', 'mt', 'sm', 'va'] },
  { id: 'skandinavien', name: 'Skandinavien', countries: ['no', 'se', 'dk', 'fi', 'is', 'fo'] },
  { id: 'mittelosteuropa', name: 'Mittelosteuropa und Baltikum', countries: ['pl', 'cz', 'sk', 'hu', 'ee', 'lv', 'lt'] },
  { id: 'balkan', name: 'Balkan', countries: ['si', 'hr', 'ba', 'rs', 'me', 'mk', 'al', 'bg', 'ro'] },
  { id: 'osteuropa', name: 'Russland und Zentralasien', countries: ['ru', 'ua', 'kz', 'kg', 'mn'] },
  { id: 'nordamerika', name: 'Nordamerika', countries: ['us', 'ca', 'mx', 'gl', 'bm'] },
  { id: 'suedamerika', name: 'Südamerika', countries: ['br', 'ar', 'uy', 'cl'] },
  { id: 'andenlaender', name: 'Andenländer', countries: ['co', 'ec', 'pe', 'bo'] },
  { id: 'mittelamerika', name: 'Mittelamerika und Karibik', countries: ['gt', 'cr', 'pa', 'do', 'pr', 'cw', 'vi'] },
  { id: 'ostasien', name: 'Ostasien', countries: ['jp', 'kr', 'tw', 'hk', 'mo'] },
  { id: 'suedostasien', name: 'Südostasien', countries: ['th', 'vn', 'kh', 'la', 'my', 'id', 'ph', 'sg'] },
  { id: 'suedasien', name: 'Südasien', countries: ['in', 'bd', 'lk', 'bt'] },
  { id: 'naher-osten', name: 'Naher Osten', countries: ['tr', 'il', 'ps', 'jo', 'lb', 'ae', 'qa', 'om'] },
  { id: 'ozeanien', name: 'Ozeanien', countries: ['au', 'nz', 'cc', 'cx', 'as', 'gu', 'mp'] },
  { id: 'suedliches-afrika', name: 'Südliches Afrika', countries: ['za', 'bw', 'ls', 'sz'] },
  { id: 'ostafrika', name: 'Ostafrika', countries: ['ke', 'ug', 'rw', 'mg', 're'] },
  { id: 'westafrika', name: 'West- und Nordafrika', countries: ['sn', 'gh', 'ng', 'st', 'eg', 'tn'] },
];

export function uniqueTitleMetas(metas: Meta[]): Meta[] {
  const titleCountries = new Map<string, Set<string>>();
  for (const m of metas) {
    let set = titleCountries.get(m.title);
    if (!set) {
      set = new Set();
      titleCountries.set(m.title, set);
    }
    set.add(m.country);
  }
  return metas.filter((m) => titleCountries.get(m.title)!.size === 1);
}

export function questionMetaId(q: Question): string {
  return q.metaId ?? q.options[q.answer].id;
}

export function lessonXp(firstTryCorrect: number): number {
  return 10 + firstTryCorrect;
}

export function seedFrom(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function shuffleWith<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function placementQuestions(
  ctx: { metas: Meta[]; countries: Country[] },
  rng: () => number,
): Question[] {
  const countryById = new Map<string, Country>(ctx.countries.map((c) => [c.id, c]));
  const used = new Set<string>();
  const questions: Question[] = [];

  for (const diff of DIFFICULTIES) {
    let taken = 0;
    let contIdx = 0;
    let emptyStreak = 0;

    while (taken < 5 && emptyStreak < CONTINENTS.length) {
      const continent = CONTINENTS[contIdx % CONTINENTS.length];
      contIdx += 1;

      const bucket = ctx.metas.filter(
        (m) =>
          !used.has(m.id) &&
          m.difficulty === diff &&
          countryById.get(m.country)?.continent === continent,
      );

      const withImage = shuffleWith(bucket.filter((m) => Boolean(m.image)), rng);
      const withoutImage = shuffleWith(bucket.filter((m) => !m.image), rng);
      const candidates = withImage.length > 0 ? [...withImage, ...withoutImage] : withoutImage;

      let added = false;
      for (const meta of candidates) {
        const qs = generateQuiz({
          types: ['meta-land'],
          count: 1,
          metas: [meta],
          countries: ctx.countries,
          allMetas: ctx.metas,
          rng,
        });
        if (qs.length > 0) {
          used.add(meta.id);
          questions.push(qs[0]);
          taken += 1;
          emptyStreak = 0;
          added = true;
          break;
        }
      }

      if (!added) {
        emptyStreak += 1;
      }
    }
  }

  return questions;
}

export function placementResult(
  questions: Question[],
  correct: boolean[],
  metaById: Map<string, Meta>,
  countryById: Map<string, Country>,
  date: string,
): Placement {
  const total = questions.length;
  let score = 0;
  const byContinent: Partial<Record<Continent, { r: number; w: number }>> = {};
  const known: string[] = [];

  const records: { continent: Continent; difficulty: Difficulty; ok: boolean }[] = [];

  for (let i = 0; i < total; i += 1) {
    const q = questions[i];
    const ok = Boolean(correct[i]);
    if (ok) score += 1;

    const metaId = questionMetaId(q);
    if (ok) known.push(metaId);

    const meta = metaById.get(metaId);
    const country = meta ? countryById.get(meta.country) : undefined;
    if (meta && country) {
      const entry = byContinent[country.continent] ?? { r: 0, w: 0 };
      if (ok) entry.r += 1;
      else entry.w += 1;
      byContinent[country.continent] = entry;
      records.push({
        continent: country.continent,
        difficulty: meta.difficulty,
        ok,
      });
    }
  }

  let level: Difficulty = 'einsteiger';
  if (total > 0) {
    const profiMin = total === 15 ? 12 : Math.ceil((12 * total) / 15);
    const fortMin = total === 15 ? 7 : Math.ceil((7 * total) / 15);
    if (score >= profiMin) level = 'profi';
    else if (score >= fortMin) level = 'fortgeschritten';
  }

  const mastered: Partial<Record<Continent, Difficulty>> = {};
  for (const continent of CONTINENTS) {
    for (const diff of DIFFICULTIES) {
      const subset = records.filter(
        (rec) => rec.continent === continent && rec.difficulty === diff,
      );
      if (subset.length === 0) continue;
      if (subset.every((rec) => rec.ok)) {
        mastered[continent] = diff;
      } else {
        break;
      }
    }
  }

  return {
    date,
    score,
    total,
    level,
    byContinent,
    mastered,
    known,
  };
}
