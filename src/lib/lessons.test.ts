import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import type { Category, Country, Meta } from '../types.ts';
import {
  lessonXp,
  placementQuestions,
  placementResult,
  questionMetaId,
  UNITS,
  uniqueTitleMetas,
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

test('lessonXp gives 10 plus one per first-try answer', () => {
  assert.equal(lessonXp(0), 10);
  assert.equal(lessonXp(6), 16);
});
