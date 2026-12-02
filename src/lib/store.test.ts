import assert from 'node:assert/strict';
import test from 'node:test';
import {
  emptyProgress,
  finishLesson,
  gradeCard,
  learned,
  load,
  recordAnswer,
  recordDaily,
  save,
  setPlacement,
  startLesson,
  streak,
  todayXp,
} from './store.ts';

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('load migrates valid v1 progress from storage', () => {
  const v1 = {
    v: 1,
    cards: {
      'de-plate': { box: 4, due: '2026-03-10', reviews: 3, lapses: 0, last: '2026-03-03' },
      'pl-poller': { box: 5, due: '2026-03-20', reviews: 4, lapses: 0, last: '2026-03-04' },
      'fr-sign': { box: 2, due: '2026-03-05', reviews: 1, lapses: 0, last: '2026-03-01' },
      'existing-ans': { box: 5, due: '2026-03-20', reviews: 4, lapses: 0, last: '2026-03-04' },
    },
    answers: {
      'vorwahl:de': { r: 2, w: 1 },
      'existing-ans': { r: 3, w: 2 },
    },
    days: ['2026-03-01', '2026-03-04'],
  };
  const storage = memoryStorage({ 'geo-metas-v1': JSON.stringify(v1) });
  const loaded = load(storage);

  assert.equal(loaded.v, 2);
  assert.deepEqual(loaded.days, ['2026-03-01', '2026-03-04']);
  assert.deepEqual(loaded.answers['vorwahl:de'], { r: 2, w: 1 });
  assert.deepEqual(loaded.answers['de-plate'], { r: 1, w: 0 });
  assert.deepEqual(loaded.answers['pl-poller'], { r: 1, w: 0 });
  assert.equal(loaded.answers['fr-sign'], undefined);
  assert.deepEqual(loaded.answers['existing-ans'], { r: 3, w: 2 });
  assert.deepEqual(loaded.lessons, {});
  assert.deepEqual(loaded.wrong, []);
  assert.equal(loaded.placement, null);
  assert.deepEqual(loaded.daily, {});
});

test('recordAnswer tracks r/w counters, days, and wrong queue capped at 50', () => {
  let p = emptyProgress();
  p = recordAnswer(p, 'a', false, '2026-12-01');
  p = recordAnswer(p, 'b', false, '2026-12-01');
  p = recordAnswer(p, 'a', false, '2026-12-01');
  assert.deepEqual(p.wrong, ['b', 'a']);
  assert.deepEqual(p.answers['a'], { r: 0, w: 2 });

  p = recordAnswer(p, 'b', true, '2026-12-02');
  assert.deepEqual(p.wrong, ['a']);
  assert.deepEqual(p.answers['b'], { r: 1, w: 1 });
  assert.deepEqual(p.days, ['2026-12-01', '2026-12-02']);

  for (let i = 0; i < 60; i += 1) {
    p = recordAnswer(p, `k${i}`, false, '2026-12-02');
  }
  assert.equal(p.wrong.length, 50);
  assert.equal(p.wrong[0], 'k10');
  assert.equal(p.wrong[49], 'k59');
});

test('startLesson and finishLesson track runs, best score, and daily xp', () => {
  let p = emptyProgress();
  p = startLesson(p, 'land-de-1');
  assert.deepEqual(p.lessons['land-de-1'], { done: 0, best: 0 });

  p = finishLesson(p, 'land-de-1', 85, 15, '2026-12-02');
  assert.deepEqual(p.lessons['land-de-1'], { done: 1, best: 85 });
  assert.equal(todayXp(p, '2026-12-02'), 15);
  assert.deepEqual(p.days, ['2026-12-02']);

  // startLesson does not overwrite existing progress
  p = startLesson(p, 'land-de-1');
  assert.deepEqual(p.lessons['land-de-1'], { done: 1, best: 85 });

  // lower pct keeps best max; xp sums
  p = finishLesson(p, 'land-de-1', 60, 13, '2026-12-02');
  assert.deepEqual(p.lessons['land-de-1'], { done: 2, best: 85 });
  assert.equal(todayXp(p, '2026-12-02'), 28);
});

test('recordDaily records score and xp only once per date', () => {
  let p = emptyProgress();
  p = recordDaily(p, '2026-12-02', 8, 20, '2026-12-02');
  assert.equal(p.daily['2026-12-02'], 8);
  assert.equal(todayXp(p, '2026-12-02'), 20);

  p = recordDaily(p, '2026-12-02', 10, 25, '2026-12-02');
  assert.equal(p.daily['2026-12-02'], 8);
  assert.equal(todayXp(p, '2026-12-02'), 20);
});

test('learned counts cards in box 3+, wrong answers reset; streak counts consecutive days', () => {
  let p = emptyProgress();
  for (let i = 0; i < 3; i++) p = gradeCard(p, 'a', true, '2026-12-01'); // box 3
  p = gradeCard(p, 'b', true, '2026-12-01');
  p = gradeCard(p, 'b', true, '2026-12-01');
  p = gradeCard(p, 'b', false, '2026-12-01'); // back to box 1
  assert.equal(p.cards.b.due, '2026-12-02');
  assert.equal(learned(p, ['a', 'b', 'missing']), 1);

  assert.equal(streak(['2026-12-01', '2026-12-02'], '2026-12-02'), 2);
  assert.equal(streak(['2026-12-01', '2026-12-02'], '2026-12-03'), 2);
  assert.equal(streak(['2026-12-01', '2026-12-02'], '2026-12-04'), 0);
});

test('load and save roundtrip v2 and fall back to empty on invalid data', () => {
  const storage = memoryStorage();
  let p = emptyProgress();
  p = setPlacement(p, {
    date: '2026-12-02',
    score: 12,
    total: 15,
    level: 'profi',
    byContinent: { europa: { r: 3, w: 0 } },
    mastered: { europa: 'profi' },
    known: ['de-plate'],
  }, '2026-12-02');
  save(storage, p);
  assert.deepEqual(load(storage), p);

  const corrupt = memoryStorage({ 'geo-metas-v2': '{broken' });
  assert.deepEqual(load(corrupt), emptyProgress());

  const wrongVer = memoryStorage({ 'geo-metas-v2': JSON.stringify({ v: 1 }) });
  assert.deepEqual(load(wrongVer), emptyProgress());
});
