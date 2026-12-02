import {
  CONTINENT_LABEL,
  type Category,
  type Continent,
  type Country,
  type Difficulty,
  type Meta,
} from '../types.ts';
import { generateQuiz, mulberry32, type Question, type QuizType } from './quiz.ts';

export type LessonKind = 'land' | 'kategorie' | 'region' | 'pruefung' | 'fehler';

export interface Lesson {
  id: string;
  kind: LessonKind;
  title: string;
  group: string;
  metaIds: string[];
  pool?: string[];
}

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
export const EXAM_SIZE = 10;
export const EXAM_BONUS = 10;

const DIFFICULTIES: readonly Difficulty[] = ['einsteiger', 'fortgeschritten', 'profi'];
const DIFFICULTY_RANK: Record<Difficulty, number> = {
  einsteiger: 0,
  fortgeschritten: 1,
  profi: 2,
};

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

export function chunk<T>(items: T[]): T[][] {
  const n = items.length;
  if (n === 0) return [];
  if (n <= 7) return [[...items]];
  const parts = Math.ceil(n / 6);
  const base = Math.floor(n / parts);
  const rem = n % parts;
  const result: T[][] = [];
  let offset = 0;
  for (let i = 0; i < parts; i += 1) {
    const size = base + (i < rem ? 1 : 0);
    result.push(items.slice(offset, offset + size));
    offset += size;
  }
  return result;
}

function byDifficulty(a: Meta, b: Meta): number {
  return DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
}

function partCategoryTitle(metas: Meta[], categoryNameById: Map<string, string>): string {
  const names: string[] = [];
  for (const m of metas) {
    const name = categoryNameById.get(m.category) ?? m.category;
    if (!names.includes(name)) names.push(name);
  }
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} und ${names[1]}`;
  return `${names[0]}, ${names[1]} und mehr`;
}

export function buildLessons(opts: {
  metas: Meta[];
  countries: Country[];
  categories: Category[];
}): Lesson[] {
  const { metas, countries, categories } = opts;
  const lessons: Lesson[] = [];

  const countryById = new Map<string, Country>(countries.map((c) => [c.id, c]));
  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);
  const categoryOrder = new Map<string, number>(sortedCategories.map((c) => [c.id, c.order]));
  const categoryNameById = new Map<string, string>(sortedCategories.map((c) => [c.id, c.name]));

  const metasByCountry = new Map<string, Meta[]>();
  for (const m of metas) {
    const list = metasByCountry.get(m.country);
    if (list) list.push(m);
    else metasByCountry.set(m.country, [m]);
  }

  // 1. Land lessons
  for (const country of countries) {
    const cMetas = metasByCountry.get(country.id);
    if (!cMetas || cMetas.length === 0) continue;

    const regional = cMetas.filter((m) => Boolean(m.region));
    const hasRegionSection = regional.length >= 3;
    const regionPartMetas = hasRegionSection ? regional : [];
    const rest = hasRegionSection ? cMetas.filter((m) => !m.region) : [...cMetas];

    const parts: { name: string; metas: Meta[] }[] = [];

    if (rest.length > 0) {
      const sortedRest = [...rest].sort(byDifficulty);
      const restChunks = chunk(sortedRest);
      parts.push({ name: 'Grundlagen', metas: restChunks[0] });

      if (restChunks.length > 1) {
        const remaining = restChunks
          .slice(1)
          .flat()
          .sort((a, b) => (categoryOrder.get(a.category) ?? 999) - (categoryOrder.get(b.category) ?? 999));
        let offset = 0;
        for (const rc of restChunks.slice(1)) {
          const slice = remaining.slice(offset, offset + rc.length);
          offset += rc.length;
          parts.push({
            name: partCategoryTitle(slice, categoryNameById),
            metas: slice,
          });
        }
      }
    }

    if (regionPartMetas.length > 0) {
      for (const rc of chunk(regionPartMetas)) {
        parts.push({ name: 'Regionen', metas: rc });
      }
    }

    const totalParts = parts.length;
    for (let i = 0; i < totalParts; i += 1) {
      const n = i + 1;
      const part = parts[i];
      const title =
        totalParts === 1
          ? `${country.name} · ${part.name}`
          : `${country.name} ${n} · ${part.name}`;
      lessons.push({
        id: `land-${country.id}-${n}`,
        kind: 'land',
        title,
        group: country.id,
        metaIds: part.metas.map((m) => m.id),
      });
    }
  }

  // 2. Kategorie lessons
  for (const cat of sortedCategories) {
    for (const continent of CONTINENTS) {
      const bucket = metas.filter(
        (m) => m.category === cat.id && countryById.get(m.country)?.continent === continent,
      );
      if (bucket.length < 4) continue;
      const parts = chunk([...bucket].sort(byDifficulty));
      const baseTitle = `${cat.name} · ${CONTINENT_LABEL[continent]}`;
      for (let i = 0; i < parts.length; i += 1) {
        const n = i + 1;
        lessons.push({
          id: `kat-${cat.id}-${continent}-${n}`,
          kind: 'kategorie',
          title: parts.length > 1 ? `${baseTitle} ${n}` : baseTitle,
          group: cat.id,
          metaIds: parts[i].map((m) => m.id),
        });
      }
    }
  }

  // 3. Per unit: "Unterscheiden" lessons (answers only from the unit) and two exams
  for (const unit of UNITS) {
    const pool = unit.countries.filter((cid) => (metasByCountry.get(cid)?.length ?? 0) > 0);
    if (pool.length === 0) continue;

    // generateQuiz needs 3 wrong answers from the group
    if (pool.length >= 4) {
      const queues = pool.map((cid) => [...metasByCountry.get(cid)!].sort(byDifficulty));
      const mixed: Meta[] = [];
      for (let idx = 0; ; idx += 1) {
        const before = mixed.length;
        for (const q of queues) if (idx < q.length) mixed.push(q[idx]);
        if (mixed.length === before) break;
      }
      const parts = chunk(mixed);
      for (let i = 0; i < parts.length; i += 1) {
        const n = i + 1;
        lessons.push({
          id: `region-${unit.id}-${n}`,
          kind: 'region',
          title: `${unit.name} · Unterscheiden${parts.length > 1 ? ` ${n}` : ''}`,
          group: unit.id,
          metaIds: parts[i].map((m) => m.id),
          pool: [...pool],
        });
      }
    }

    const unitMetaIds = pool.flatMap((cid) => metasByCountry.get(cid)!.map((m) => m.id));
    for (const section of [1, 2]) {
      lessons.push({
        id: `pruefung-${unit.id}-${section}`,
        kind: 'pruefung',
        title: `${unit.name} · Prüfung${section === 2 ? ' 2' : ''}`,
        group: unit.id,
        metaIds: unitMetaIds,
        ...(pool.length >= 4 ? { pool: [...pool] } : {}),
      });
    }
  }

  return lessons;
}

export function mistakesLesson(wrong: string[], metaIds: Set<string>): Lesson | null {
  const picked: string[] = [];
  const seen = new Set<string>();
  for (let i = wrong.length - 1; i >= 0 && picked.length < 7; i -= 1) {
    const id = wrong[i];
    if (metaIds.has(id) && !seen.has(id)) {
      seen.add(id);
      picked.push(id);
    }
  }
  if (picked.length === 0) return null;
  return {
    id: 'fehler',
    kind: 'fehler',
    title: 'Fehler wiederholen',
    group: 'fehler',
    metaIds: picked,
  };
}

export function questionMetaId(q: Question): string {
  return q.metaId ?? q.options[q.answer].id;
}

export function lessonQuestions(
  lesson: Lesson,
  ctx: { metas: Meta[]; countries: Country[] },
  rng: () => number,
): Question[] {
  const metaById = new Map<string, Meta>(ctx.metas.map((m) => [m.id, m]));
  let countries = ctx.countries;
  let allMetas = ctx.metas;

  if (lesson.pool) {
    const poolSet = new Set(lesson.pool);
    countries = ctx.countries.filter((c) => poolSet.has(c.id));
    allMetas = ctx.metas.filter((m) => poolSet.has(m.country));
  }

  const ids = lesson.kind === 'pruefung' ? shuffleWith(lesson.metaIds, rng).slice(0, EXAM_SIZE) : lesson.metaIds;
  const questions: Question[] = [];
  for (let i = 0; i < ids.length; i += 1) {
    const meta = metaById.get(ids[i]);
    if (!meta) continue;
    const primary: QuizType = i % 2 === 0 ? 'meta-land' : 'land-meta';
    const fallback: QuizType = primary === 'meta-land' ? 'land-meta' : 'meta-land';

    let qs = generateQuiz({
      types: [primary],
      count: 1,
      metas: [meta],
      countries,
      allMetas,
      rng,
    });
    if (qs.length === 0) {
      qs = generateQuiz({
        types: [fallback],
        count: 1,
        metas: [meta],
        countries,
        allMetas,
        rng,
      });
    }
    if (qs.length > 0) {
      questions.push(qs[0]);
    }
  }
  return questions;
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

export function dailyQuestions(
  date: string,
  ctx: { metas: Meta[]; countries: Country[] },
): Question[] {
  return generateQuiz({
    types: ['meta-land', 'land-meta'],
    count: 10,
    metas: ctx.metas,
    countries: ctx.countries,
    allMetas: ctx.metas,
    rng: mulberry32(seedFrom('metas:' + date)),
  });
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

export function lessonKnown(
  lesson: Lesson,
  placement: Placement | null,
  metaById: Map<string, Meta>,
  countryById: Map<string, Country>,
): boolean {
  if (!placement || lesson.kind === 'fehler' || lesson.metaIds.length === 0) {
    return false;
  }
  const knownSet = new Set(placement.known);
  return lesson.metaIds.every((id) => {
    if (knownSet.has(id)) return true;
    const meta = metaById.get(id);
    if (!meta) return false;
    const country = countryById.get(meta.country);
    if (!country) return false;
    const masteredDiff = placement.mastered[country.continent];
    // one lucky answer is not enough: the continent must be flawless in the test
    if (!masteredDiff || (placement.byContinent[country.continent]?.w ?? 1) > 0) return false;
    return DIFFICULTY_RANK[meta.difficulty] <= DIFFICULTY_RANK[masteredDiff];
  });
}

export interface PathUnit {
  unit: Unit;
  number: number;
  nodes: Lesson[];
}

export interface PathSection {
  number: number;
  title: string;
  units: PathUnit[];
}

// Section 1: per unit each country's first lesson (countries with >= 4 metas), Unterscheiden 1, exam.
// Section 2: the remaining country parts, Unterscheiden 2, exam 2.
export function buildPath(lessons: Lesson[]): PathSection[] {
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const landByCountry = new Map<string, Lesson[]>();
  for (const l of lessons) {
    if (l.kind === 'land') landByCountry.set(l.group, [...(landByCountry.get(l.group) ?? []), l]);
  }
  const clean = (list: (Lesson | undefined)[]) => list.filter((l): l is Lesson => Boolean(l));
  const sections: PathSection[] = [
    { number: 1, title: 'Grundlagen', units: [] },
    { number: 2, title: 'Vertiefung', units: [] },
  ];
  UNITS.forEach((unit, i) => {
    const big = unit.countries
      .map((cid) => landByCountry.get(cid) ?? [])
      .filter((parts) => parts.reduce((n, l) => n + l.metaIds.length, 0) >= 4);
    const nodes1 = clean([...big.map((parts) => parts[0]), byId.get(`region-${unit.id}-1`), byId.get(`pruefung-${unit.id}-1`)]);
    const nodes2 = clean([...big.flatMap((parts) => parts.slice(1)), byId.get(`region-${unit.id}-2`)]);
    if (nodes1.length > 0) sections[0].units.push({ unit, number: i + 1, nodes: nodes1 });
    if (nodes2.length > 0) {
      sections[1].units.push({ unit, number: i + 1, nodes: clean([...nodes2, byId.get(`pruefung-${unit.id}-2`)]) });
    }
  });
  return sections;
}

export function pathNodes(path: PathSection[]): Lesson[] {
  return path.flatMap((s) => s.units.flatMap((u) => u.nodes));
}

// First node not finished and not already known from the placement test; null when the path is done.
export function currentNode(
  path: PathSection[],
  stats: Record<string, LessonStats>,
  known: (l: Lesson) => boolean,
): Lesson | null {
  return pathNodes(path).find((l) => !((stats[l.id]?.done ?? 0) > 0) && !known(l)) ?? null;
}

export function lessonStatus(stats: LessonStats | undefined): 'neu' | 'angefangen' | 'fertig' {
  if (!stats) return 'neu';
  return stats.done > 0 ? 'fertig' : 'angefangen';
}
