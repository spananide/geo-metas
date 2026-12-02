import assert from 'node:assert/strict';
import test from 'node:test';
import {
  emptyProgress,
  learned,
  load,
  recordAnswer,
  recordReview,
  save,
  streak,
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

test('recordReview and recordAnswer update progress immutably', () => {
  const p0 = emptyProgress();
  const p1 = recordReview(p0, 'de-plate', 3, '2026-03-10');
  assert.equal(Object.keys(p0.cards).length, 0);
  assert.equal(p1.cards['de-plate']?.box, 2);
  assert.deepEqual(p1.days, ['2026-03-10']);

  const p2 = recordAnswer(p1, 'vorwahl:de', true, '2026-03-10');
  const p3 = recordAnswer(p2, 'vorwahl:de', false, '2026-03-11');
  assert.deepEqual(p3.answers['vorwahl:de'], { r: 1, w: 1 });
  assert.deepEqual(p3.days, ['2026-03-10', '2026-03-11']);
});

test('streak stops at gaps and counts ending today or yesterday', () => {
  const days = ['2026-03-01', '2026-03-02', '2026-03-04', '2026-03-05'];
  assert.equal(streak(days, '2026-03-05'), 2);
  assert.equal(streak(days, '2026-03-06'), 2); // ended yesterday
  assert.equal(streak(days, '2026-03-07'), 0); // gap of >1 day
  assert.equal(streak([], '2026-03-05'), 0);
});

test('learned counts cards in box 4 or 5', () => {
  let p = emptyProgress();
  p = recordReview(p, 'a', 3, '2026-03-01'); // box 2
  p = {
    ...p,
    cards: {
      ...p.cards,
      b: { box: 4, due: '2026-03-10', reviews: 3, lapses: 0, last: '2026-03-03' },
      c: { box: 5, due: '2026-03-25', reviews: 4, lapses: 0, last: '2026-03-04' },
    },
  };
  assert.equal(learned(p, ['a', 'b', 'c', 'missing']), 2);
});

test('load and save roundtrip and fall back on invalid JSON', () => {
  const storage = memoryStorage();
  let p = emptyProgress();
  p = recordReview(p, 'de-plate', 3, '2026-03-10');
  save(storage, p);

  const loaded = load(storage);
  assert.deepEqual(loaded, p);

  const corrupt = memoryStorage({ 'geo-metas-v1': '{broken' });
  assert.deepEqual(load(corrupt), emptyProgress());

  const wrongVer = memoryStorage({ 'geo-metas-v1': JSON.stringify({ v: 2 }) });
  assert.deepEqual(load(wrongVer), emptyProgress());
});
