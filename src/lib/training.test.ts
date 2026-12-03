import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import type { Country, Meta, MetaImage } from '../types.ts';
import { uniqueTitleMetas } from './lessons.ts';
import { mulberry32 } from './quiz.ts';
import { buildRound, dailyTraining, grade, makeQuestion, trainingPool, unitPool, type Card } from './training.ts';

const countries = JSON.parse(fs.readFileSync('src/data/countries.json', 'utf8')) as Country[];
const photos = JSON.parse(fs.readFileSync('src/data/photos.json', 'utf8')) as Record<string, MetaImage[]>;
const metas: Meta[] = [];
for (const f of fs.readdirSync('src/data/metas')) {
  for (const e of JSON.parse(fs.readFileSync(`src/data/metas/${f}`, 'utf8'))) {
    const m = { ...e, country: f.replace('.json', '') } as Meta;
    const mapped = photos[m.id];
    m.photos = mapped?.length
      ? mapped.map((p) => ({ ...p, src: `/${p.src}`, source: 'mapillary' as const }))
      : m.image
        ? [m.image]
        : [];
    m.image = m.photos[0] ?? null;
    metas.push(m);
  }
}
const pool = trainingPool(uniqueTitleMetas(metas));
const ctx = { pool, countries };

test('grade moves up on correct, back to box 1 (tomorrow) on wrong', () => {
  const a = grade(undefined, true, '2026-12-03');
  assert.deepEqual(a, { box: 1, due: '2026-12-04' });
  const b = grade({ box: 3, due: '2026-12-03' }, true, '2026-12-03');
  assert.deepEqual(b, { box: 4, due: '2026-12-10' });
  assert.deepEqual(grade({ box: 5, due: '2026-12-03' }, true, '2026-12-03').box, 5);
  assert.deepEqual(grade({ box: 4, due: '2026-12-03' }, false, '2026-12-03'), { box: 1, due: '2026-12-04' });
});

test('pool has only photo metas, Germany first', () => {
  assert.ok(pool.length > 300);
  assert.ok(pool.every((m) => m.image));
  assert.ok(['de', 'at', 'ch', 'li'].includes(pool[0].country));
});

test('round: due first, then at most MAX_NEW new, then practice', () => {
  const today = '2026-12-03';
  const cards: Record<string, Card> = {
    [pool[10].id]: { box: 2, due: '2026-12-01' },
    [pool[11].id]: { box: 1, due: '2026-12-03' },
    [pool[12].id]: { box: 4, due: '2027-01-01' },
  };
  const round = buildRound({ pool, cards, today });
  assert.equal(round.length, 8, '2 due + 5 new + 1 practice');
  assert.deepEqual(round.slice(0, 2).map((r) => r.metaId), [pool[10].id, pool[11].id]);
  assert.equal(round.filter((r) => r.isNew).length, 5);
  assert.ok(round.some((r) => r.metaId === pool[12].id && !r.isNew), 'not-due card used as practice');
  assert.equal(new Set(round.map((r) => r.metaId)).size, round.length);

  const empty = buildRound({ pool, cards: {}, today });
  assert.equal(empty.length, 5, 'a first round has only the new cards');
});

test('unit pool restricts to that unit', () => {
  const sk = unitPool(pool, 'skandinavien');
  assert.ok(sk.length > 0 && sk.every((m) => ['no', 'se', 'dk', 'fi', 'is', 'fo'].includes(m.country)));
});

test('questions: 4 distinct options, answer is the meta or its country', () => {
  const rng = mulberry32(3);
  let kinds = new Set<string>();
  for (const m of pool.slice(0, 200)) {
    const q = makeQuestion(m, ctx, rng);
    assert.ok(q, `no question for ${m.id}`);
    kinds.add(q.kind);
    assert.equal(new Set(q.options).size, 4);
    if (q.kind === 'foto-land') assert.equal(q.options[q.answer], m.country);
    else {
      assert.equal(q.options[q.answer], m.id);
      const byId = new Map(pool.map((p) => [p.id, p]));
      assert.equal(new Set(q.options.map((id) => byId.get(id)!.country)).size, 4, 'photos from 4 countries');
    }
  }
  assert.equal(kinds.size, 2);
});

test('daily training is the same for the same date', () => {
  const a = dailyTraining('2026-12-03', ctx);
  assert.equal(a.length, 10);
  assert.deepEqual(dailyTraining('2026-12-03', ctx), a);
  assert.notDeepEqual(dailyTraining('2026-12-04', ctx), a);
});
