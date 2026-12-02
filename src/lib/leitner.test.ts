import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays } from './dates.ts';
import { buildSession, INTERVALS, isDue, review, type CardState } from './leitner.ts';

test('review transitions from new card across all ratings', () => {
  const today = '2026-03-01';

  const r1 = review(undefined, 1, today);
  assert.equal(r1.box, 1);
  assert.equal(r1.lapses, 1);
  assert.equal(r1.reviews, 1);
  assert.equal(r1.due, addDays(today, INTERVALS[0]));
  assert.equal(r1.last, today);

  const r2 = review(undefined, 2, today);
  assert.equal(r2.box, 1);
  assert.equal(r2.lapses, 0);
  assert.equal(r2.reviews, 1);
  assert.equal(r2.due, addDays(today, INTERVALS[0]));

  const r3 = review(undefined, 3, today);
  assert.equal(r3.box, 2);
  assert.equal(r3.lapses, 0);
  assert.equal(r3.reviews, 1);
  assert.equal(r3.due, addDays(today, INTERVALS[1]));
});

test('review transitions through boxes and caps at box 5', () => {
  let card: CardState = {
    box: 2,
    due: '2026-03-02',
    reviews: 1,
    lapses: 0,
    last: '2026-03-01',
  };

  card = review(card, 2, '2026-03-02');
  assert.equal(card.box, 2);
  assert.equal(card.due, '2026-03-03');
  assert.equal(card.reviews, 2);

  card = review(card, 3, '2026-03-03');
  assert.equal(card.box, 3);
  assert.equal(card.due, addDays('2026-03-03', 3));

  card = review(card, 3, '2026-03-06');
  assert.equal(card.box, 4);
  assert.equal(card.due, addDays('2026-03-06', 7));

  card = review(card, 3, '2026-03-13');
  assert.equal(card.box, 5);
  assert.equal(card.due, addDays('2026-03-13', 21));

  // Box 5 stays capped at 5 on rating 3
  card = review(card, 3, '2026-04-03');
  assert.equal(card.box, 5);
  assert.equal(card.due, addDays('2026-04-03', 21));

  // Rating 1 drops back to box 1 and increments lapses
  card = review(card, 1, '2026-04-24');
  assert.equal(card.box, 1);
  assert.equal(card.lapses, 1);
  assert.equal(card.due, '2026-04-24');
});

test('isDue returns false for undefined and future cards, true for today or overdue', () => {
  assert.equal(isDue(undefined, '2026-03-10'), false);
  assert.equal(
    isDue({ box: 2, due: '2026-03-10', reviews: 1, lapses: 0, last: '2026-03-09' }, '2026-03-10'),
    true,
  );
  assert.equal(
    isDue({ box: 2, due: '2026-03-08', reviews: 1, lapses: 0, last: '2026-03-07' }, '2026-03-10'),
    true,
  );
  assert.equal(
    isDue({ box: 2, due: '2026-03-11', reviews: 1, lapses: 0, last: '2026-03-10' }, '2026-03-10'),
    false,
  );
});

test('buildSession puts oldest due cards first, then up to maxNew unseen cards', () => {
  const cards: Record<string, CardState> = {
    a: { box: 2, due: '2026-03-09', reviews: 1, lapses: 0, last: '2026-03-08' },
    b: { box: 3, due: '2026-03-05', reviews: 2, lapses: 0, last: '2026-03-02' },
    c: { box: 2, due: '2026-03-15', reviews: 1, lapses: 0, last: '2026-03-10' },
  };
  const ids = ['a', 'n1', 'b', 'n2', 'c', 'n3', 'n4'];
  const session = buildSession(ids, cards, '2026-03-10', 2);
  assert.deepEqual(session, ['b', 'a', 'n1', 'n2']);
});
