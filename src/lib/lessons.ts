import {
  CONTINENT_LABEL,
  type Category,
  type Continent,
  type Country,
  type Difficulty,
  type Meta,
} from '../types.ts';
import { generateQuiz, mulberry32, type Question, type QuizType } from './quiz.ts';

export type LessonKind = 'land' | 'kategorie' | 'region' | 'fehler';

export interface Lesson {
  id: string;
  kind: LessonKind;
  title: string;
  group: string;
  metaIds: string[];
  pool?: string[];
}

export interface RegionGroup {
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

export const REGION_GROUPS: RegionGroup[] = [
  { id: 'skandinavien', name: 'Skandinavien', countries: ['no', 'se', 'dk', 'fi', 'is', 'fo'] },
  { id: 'baltikum', name: 'Baltikum und Nachbarn', countries: ['ee', 'lv', 'lt', 'fi', 'pl'] },
  { id: 'balkan', name: 'Balkan', countries: ['si', 'hr', 'ba', 'rs', 'me', 'mk', 'al', 'bg', 'ro'] },
  { id: 'benelux', name: 'Benelux und Nachbarn', countries: ['be', 'nl', 'lu', 'fr', 'de'] },
  { id: 'britische-inseln', name: 'Britische Inseln', countries: ['gb', 'ie', 'im', 'je'] },
  { id: 'alpen', name: 'Alpenländer', countries: ['de', 'at', 'ch', 'li'] },
  { id: 'iberien', name: 'Iberien', countries: ['es', 'pt', 'ad', 'gi'] },
  { id: 'mitteleuropa', name: 'Mitteleuropa', countries: ['pl', 'cz', 'sk', 'hu'] },
  { id: 'osteuropa', name: 'Osteuropa und Zentralasien', countries: ['ru', 'ua', 'kz', 'kg', 'mn'] },
  { id: 'andenlaender', name: 'Andenländer', countries: ['co', 'ec', 'pe', 'bo', 'cl', 'ar'] },
  { id: 'mittelamerika', name: 'Mittelamerika', countries: ['mx', 'gt', 'cr', 'pa'] },
  { id: 'nordamerika', name: 'Nordamerika', countries: ['us', 'ca'] },
  { id: 'karibik', name: 'Karibik', countries: ['do', 'pr', 'cw', 'vi', 'bm'] },
  { id: 'suedostasien', name: 'Südostasien', countries: ['th', 'vn', 'kh', 'la', 'my', 'id', 'ph', 'sg'] },
  { id: 'ostasien', name: 'Ostasien', countries: ['jp', 'kr', 'tw', 'hk', 'mo'] },
  { id: 'suedasien', name: 'Südasien', countries: ['in', 'bd', 'lk', 'bt'] },
  { id: 'naher-osten', name: 'Naher Osten', countries: ['tr', 'il', 'ps', 'jo', 'lb', 'ae', 'qa', 'om'] },
  { id: 'ostafrika', name: 'Ostafrika', countries: ['ke', 'ug', 'rw', 'mg'] },
  { id: 'westafrika', name: 'Westafrika', countries: ['sn', 'gh', 'ng'] },
  { id: 'suedliches-afrika', name: 'Südliches Afrika', countries: ['za', 'bw', 'ls', 'sz'] },
  { id: 'ozeanien', name: 'Australien und Neuseeland', countries: ['au', 'nz'] },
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

  // 3. Region lessons
  for (const rg of REGION_GROUPS) {
    const pool = rg.countries.filter((cid) => (metasByCountry.get(cid)?.length ?? 0) > 0);
    // generateQuiz needs 3 wrong answers from the group
    if (pool.length < 4) continue;

    const queues = pool.map((cid) => [...metasByCountry.get(cid)!].sort(byDifficulty));
    const mixed: Meta[] = [];
    let idx = 0;
    let added = true;
    while (added) {
      added = false;
      for (const q of queues) {
        if (idx < q.length) {
          mixed.push(q[idx]);
          added = true;
        }
      }
      idx += 1;
    }

    const parts = chunk(mixed);
    for (let i = 0; i < parts.length; i += 1) {
      const n = i + 1;
      lessons.push({
        id: `region-${rg.id}-${n}`,
        kind: 'region',
        title: parts.length > 1 ? `${rg.name} ${n}` : rg.name,
        group: rg.id,
        metaIds: parts[i].map((m) => m.id),
        pool: [...pool],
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

  const questions: Question[] = [];
  for (let i = 0; i < lesson.metaIds.length; i += 1) {
    const meta = metaById.get(lesson.metaIds[i]);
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

export function forYou(opts: {
  lessons: Lesson[];
  stats: Record<string, LessonStats>;
  placement: Placement | null;
  mistakes: Lesson | null;
  metaById: Map<string, Meta>;
  countryById: Map<string, Country>;
  n?: number;
}): Lesson[] {
  const { lessons, stats, placement, mistakes, metaById, countryById, n = 5 } = opts;
  if (n <= 0) return [];

  const result: Lesson[] = [];
  if (mistakes) {
    result.push(mistakes);
    if (result.length >= n) return result;
  }

  const preferEasy = !placement || placement.level === 'einsteiger';
  const scored: { lesson: Lesson; score: number; index: number; continent?: Continent }[] = [];

  for (let i = 0; i < lessons.length; i += 1) {
    const lesson = lessons[i];
    const st = stats[lesson.id];
    if (st && st.done > 0) continue;
    if (lessonKnown(lesson, placement, metaById, countryById)) continue;

    const firstMeta = lesson.metaIds.length > 0 ? metaById.get(lesson.metaIds[0]) : undefined;
    const continent = firstMeta ? countryById.get(firstMeta.country)?.continent : undefined;
    const contStats = continent ? placement?.byContinent[continent] : undefined;
    const totalCont = contStats ? contStats.r + contStats.w : 0;
    let score = totalCont > 0 && contStats ? contStats.w / totalCont : 0.5;

    if (st && st.done === 0) score += 1;
    if (lesson.kind === 'land' && lesson.id.endsWith('-1')) score += 0.3;
    if (lesson.kind === 'kategorie') score -= 0.2;

    for (const id of lesson.metaIds) {
      const m = metaById.get(id);
      if (!m) continue;
      if (m.image) score += 0.02;
      if (preferEasy ? m.difficulty === 'einsteiger' : m.difficulty !== 'einsteiger') {
        score += 0.05;
      }
    }

    scored.push({ lesson, score, index: i, continent });
  }

  // on a tie, groups with more content first (well-researched, well-known countries before Andorra)
  const groupSize = new Map<string, number>();
  for (const l of lessons) groupSize.set(l.group, (groupSize.get(l.group) ?? 0) + l.metaIds.length);
  const size = (l: Lesson) => groupSize.get(l.group) ?? 0;
  scored.sort((a, b) => b.score - a.score || size(b.lesson) - size(a.lesson) || a.index - b.index);

  const picked = new Set<string>();
  const contCount = new Map<Continent, number>();

  for (const item of scored) {
    if (result.length >= n) break;
    if (item.continent && (contCount.get(item.continent) ?? 0) >= 2) continue;
    result.push(item.lesson);
    picked.add(item.lesson.id);
    if (item.continent) {
      contCount.set(item.continent, (contCount.get(item.continent) ?? 0) + 1);
    }
  }

  if (result.length < n) {
    for (const item of scored) {
      if (result.length >= n) break;
      if (picked.has(item.lesson.id)) continue;
      result.push(item.lesson);
    }
  }

  return result;
}

export function lessonStatus(stats: LessonStats | undefined): 'neu' | 'angefangen' | 'fertig' {
  if (!stats) return 'neu';
  return stats.done > 0 ? 'fertig' : 'angefangen';
}
