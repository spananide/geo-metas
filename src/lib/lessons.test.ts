import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import type { Category, Country, Meta } from '../types.ts';
import {
  buildLessons,
  chunk,
  dailyQuestions,
  buildPath,
  currentNode,
  EXAM_SIZE,
  pathNodes,
  UNITS,
  lessonKnown,
  lessonQuestions,
  lessonStatus,
  lessonXp,
  mistakesLesson,
  placementQuestions,
  placementResult,
  questionMetaId,
  uniqueTitleMetas,
  type LessonStats,
} from './lessons.ts';
import { mulberry32 } from './quiz.ts';

function loadRealData(): {
  countries: Country[];
  categories: Category[];
  metas: Meta[];
  uniqueMetas: Meta[];
} {
  const dataDir = path.resolve(process.cwd(), 'src/data');
  const countriesRaw = JSON.parse(
    fs.readFileSync(path.join(dataDir, 'countries.json'), 'utf8'),
  ) as Country[];
  const countries = [...countriesRaw].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const categories = JSON.parse(
    fs.readFileSync(path.join(dataDir, 'categories.json'), 'utf8'),
  ) as Category[];

  const metasDir = path.join(dataDir, 'metas');
  const files = fs
    .readdirSync(metasDir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  const metas: Meta[] = [];
  for (const file of files) {
    const countryId = file.slice(0, -'.json'.length);
    const entries = JSON.parse(
      fs.readFileSync(path.join(metasDir, file), 'utf8'),
    ) as Omit<Meta, 'country'>[];
    for (const entry of entries) {
      metas.push({ ...entry, country: countryId });
    }
  }
  const uniqueMetas = uniqueTitleMetas(metas);
  return { countries, categories, metas, uniqueMetas };
}

const real = loadRealData();
const ctx = { metas: real.uniqueMetas, countries: real.countries };
const metaById = new Map(real.uniqueMetas.map((m) => [m.id, m]));
const countryById = new Map(real.countries.map((c) => [c.id, c]));
const lessons = buildLessons({
  metas: real.uniqueMetas,
  countries: real.countries,
  categories: real.categories,
});

test('chunk splits arrays according to lesson size rules', () => {
  assert.deepEqual(chunk([]), []);
  assert.deepEqual(
    chunk([1, 2, 3, 4, 5]).map((c) => c.length),
    [5],
  );
  assert.deepEqual(
    chunk([1, 2, 3, 4, 5, 6, 7]).map((c) => c.length),
    [7],
  );
  assert.deepEqual(
    chunk([1, 2, 3, 4, 5, 6, 7, 8]).map((c) => c.length),
    [4, 4],
  );
  assert.deepEqual(
    chunk(Array.from({ length: 13 }, (_, i) => i)).map((c) => c.length),
    [5, 4, 4],
  );
});

test('buildLessons covers every unique-title meta in land lessons with 1-7 metas and unique ids', () => {
  const landLessons = lessons.filter((l) => l.kind === 'land');
  assert.ok(landLessons.length > 0);

  const ids = new Set<string>();
  for (const l of lessons) {
    assert.ok(!ids.has(l.id), `duplicate lesson id: ${l.id}`);
    ids.add(l.id);
    assert.ok(l.metaIds.length >= 1 && (l.kind === 'pruefung' || l.metaIds.length <= 7), `bad size in ${l.id}: ${l.metaIds.length}`);
  }

  const covered = new Set<string>();
  for (const l of landLessons) {
    for (const id of l.metaIds) covered.add(id);
  }
  for (const m of real.uniqueMetas) {
    assert.ok(covered.has(m.id), `meta ${m.id} missing from land lessons`);
  }
});

test('region lessons only use pool countries for meta-land options and lesson metas', () => {
  const regionLessons = lessons.filter((l) => l.kind === 'region');
  assert.ok(regionLessons.length > 0);

  const rng = mulberry32(42);
  for (const lesson of regionLessons) {
    assert.ok(lesson.pool && lesson.pool.length >= 4, `missing pool for ${lesson.id}`);
    const poolSet = new Set(lesson.pool);
    for (const mid of lesson.metaIds) {
      const m = metaById.get(mid)!;
      assert.ok(poolSet.has(m.country), `meta ${mid} country ${m.country} not in pool of ${lesson.id}`);
    }

    const qs = lessonQuestions(lesson, ctx, rng);
    assert.equal(qs.length, lesson.metaIds.length, `${lesson.id} has metas without a question`);
    for (const q of qs) {
      if (q.type === 'meta-land') {
        for (const opt of q.options) {
          assert.ok(
            poolSet.has(opt.id),
            `option ${opt.id} outside pool ${lesson.pool.join(',')} in ${lesson.id}`,
          );
        }
      }
    }
  }
});

test('mistakesLesson returns null when empty, drops unknown ids, and keeps last 7 most recent first', () => {
  const validIds = new Set(['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9']);
  assert.equal(mistakesLesson([], validIds), null);
  assert.equal(mistakesLesson(['vorwahl:de', 'domain:pl'], validIds), null);

  const wrong = ['m1', 'vorwahl:de', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'unknown'];
  const lesson = mistakesLesson(wrong, validIds);
  assert.ok(lesson);
  assert.equal(lesson.id, 'fehler');
  assert.equal(lesson.kind, 'fehler');
  assert.equal(lesson.group, 'fehler');
  assert.deepEqual(lesson.metaIds, ['m9', 'm8', 'm7', 'm6', 'm5', 'm4', 'm3']);
});

test('dailyQuestions is deterministic per date and returns 10 questions', () => {
  const a1 = dailyQuestions('2026-12-02', ctx);
  const a2 = dailyQuestions('2026-12-02', ctx);
  const b = dailyQuestions('2026-12-03', ctx);

  assert.equal(a1.length, 10);
  assert.deepEqual(a1, a2);
  assert.notDeepEqual(a1, b);
});

test('placementQuestions returns 15 distinct questions and placementResult scores accurately', () => {
  const qs = placementQuestions(ctx, mulberry32(1234));
  assert.equal(qs.length, 15);
  const metaIds = qs.map((q) => questionMetaId(q));
  assert.equal(new Set(metaIds).size, 15);

  const allRight = placementResult(
    qs,
    qs.map(() => true),
    metaById,
    countryById,
    '2026-12-02',
  );
  assert.equal(allRight.score, 15);
  assert.equal(allRight.total, 15);
  assert.equal(allRight.level, 'profi');
  assert.deepEqual(allRight.known, metaIds);

  const allWrong = placementResult(
    qs,
    qs.map(() => false),
    metaById,
    countryById,
    '2026-12-02',
  );
  assert.equal(allWrong.score, 0);
  assert.equal(allWrong.total, 15);
  assert.equal(allWrong.level, 'einsteiger');
  assert.deepEqual(allWrong.known, []);
  assert.deepEqual(allWrong.mastered, {});
});

test('lessonKnown uses the placement test', () => {
  const sampleLand = lessons.find((l) => l.kind === 'land')!;
  assert.equal(lessonKnown(sampleLand, null, metaById, countryById), false);

  const knownPlacement = {
    date: '2026-12-02',
    score: 15,
    total: 15,
    level: 'profi' as const,
    byContinent: {},
    mastered: {},
    known: [...sampleLand.metaIds],
  };
  assert.equal(lessonKnown(sampleLand, knownPlacement, metaById, countryById), true);

  const mistakes = mistakesLesson([real.uniqueMetas[0].id], new Set(real.uniqueMetas.map((m) => m.id)))!;
  assert.equal(lessonKnown(mistakes, knownPlacement, metaById, countryById), false);

});

test('lessonXp and lessonStatus return expected values', () => {
  assert.equal(lessonXp(0), 10);
  assert.equal(lessonXp(6), 16);
  assert.equal(lessonStatus(undefined), 'neu');
  assert.equal(lessonStatus({ done: 0, best: 0 }), 'angefangen');
  assert.equal(lessonStatus({ done: 1, best: 80 }), 'fertig');
});

test('every country belongs to exactly one unit', () => {
  const seen = new Map<string, string>();
  for (const unit of UNITS) {
    for (const cid of unit.countries) {
      assert.ok(!seen.has(cid), `${cid} in ${seen.get(cid)} and ${unit.id}`);
      seen.set(cid, unit.id);
    }
  }
  for (const c of real.countries) assert.ok(seen.has(c.id), `${c.id} has no unit`);
  for (const cid of seen.keys()) assert.ok(countryById.has(cid), `unknown country ${cid} in UNITS`);
});

test('exams ask at most EXAM_SIZE questions, answers only from the unit', () => {
  const rng = mulberry32(7);
  const exams = lessons.filter((l) => l.kind === 'pruefung');
  assert.ok(exams.length > 0);
  for (const exam of exams) {
    const qs = lessonQuestions(exam, ctx, rng);
    assert.ok(qs.length > 0 && qs.length <= EXAM_SIZE, `${exam.id}: ${qs.length} questions`);
    if (!exam.pool) continue;
    const pool = new Set(exam.pool);
    for (const q of qs) {
      if (q.type === 'meta-land') for (const o of q.options) assert.ok(pool.has(o.id), `${exam.id}: ${o.id} not in unit`);
    }
  }
});

test('path only holds existing lessons, no nodes for tiny countries, current node is the first unfinished', () => {
  const path = buildPath(lessons);
  const ids = new Set(lessons.map((l) => l.id));
  const nodes = pathNodes(path);
  assert.ok(nodes.length > 20);
  for (const n of nodes) assert.ok(ids.has(n.id), `missing ${n.id}`);
  assert.equal(new Set(nodes.map((n) => n.id)).size, nodes.length, 'node used twice');

  const size = (cid: string) => lessons.filter((l) => l.kind === 'land' && l.group === cid).reduce((n, l) => n + l.metaIds.length, 0);
  for (const n of nodes) if (n.kind === 'land') assert.ok(size(n.group) >= 4, `${n.id} is a tiny country`);

  assert.equal(path[0].units[0].unit.id, 'alpen');
  assert.equal(currentNode(path, {}, () => false)?.id, nodes[0].id);
  const stats: Record<string, LessonStats> = { [nodes[0].id]: { done: 1, best: 90 }, [nodes[1].id]: { done: 0, best: 0 } };
  assert.equal(currentNode(path, stats, () => false)?.id, nodes[1].id);
  assert.equal(currentNode(path, stats, (l) => l.id === nodes[1].id)?.id, nodes[2].id);
  const allDone = Object.fromEntries(nodes.map((n) => [n.id, { done: 1, best: 100 }]));
  assert.equal(currentNode(path, allDone, () => false), null);
});
