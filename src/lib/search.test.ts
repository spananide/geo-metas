import assert from 'node:assert/strict';
import test from 'node:test';
import type { Country, Meta } from '../types.ts';
import { search } from './search.ts';

const countries: Country[] = [
  {
    id: 'pl',
    name: 'Polen',
    aliases: ['Poland', 'Polska'],
    continent: 'europa',
    region: 'Mitteleuropa',
    coverage: 'offiziell',
    phone: '+48',
    tld: '.pl',
    drivingSide: 'rechts',
    hemisphere: 'N',
    languages: ['Polnisch'],
    script: 'Latein',
    specialChars: ['ł'],
    pos: [530, 95],
  },
  {
    id: 'cz',
    name: 'Tschechien',
    aliases: ['Czechia', 'Česká republika'],
    continent: 'europa',
    region: 'Mitteleuropa',
    coverage: 'offiziell',
    phone: '+420',
    tld: '.cz',
    drivingSide: 'rechts',
    hemisphere: 'N',
    languages: ['Tschechisch'],
    script: 'Latein',
    specialChars: ['ř'],
    pos: [520, 102],
  },
  {
    id: 'at',
    name: 'Österreich',
    aliases: ['Austria'],
    continent: 'europa',
    region: 'Mitteleuropa',
    coverage: 'offiziell',
    phone: '+43',
    tld: '.at',
    drivingSide: 'rechts',
    hemisphere: 'N',
    languages: ['Deutsch'],
    script: 'Latein',
    specialChars: ['ß'],
    pos: [515, 110],
  },
];

const metas: Meta[] = [
  {
    id: 'pl-bollard',
    country: 'pl',
    category: 'poller',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Polnischer Poller mit rotem Band',
    text: 'Weißer Leitpfosten mit rotem Band und Nummer.',
  },
  {
    id: 'cz-bollard',
    country: 'cz',
    category: 'poller',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Tschechischer Poller',
    text: 'Zwei orangefarbene Reflektoren.',
  },
];

test('search returns empty for blank query', () => {
  assert.deepEqual(search('   ', countries, metas), []);
});

test('search matches country name and alias without diacritics', () => {
  const byName = search('osterreich', countries, metas);
  assert.equal(byName[0]?.kind, 'country');
  assert.equal(byName[0]?.id, 'at');

  const byAlias = search('ceska', countries, metas);
  assert.equal(byAlias[0]?.kind, 'country');
  assert.equal(byAlias[0]?.id, 'cz');
});

test('search matches phone numbers (+48, 48, 0048) and TLDs (.pl, pl)', () => {
  for (const q of ['+48', '48', '0048', '.pl', 'pl']) {
    const res = search(q, countries, metas);
    assert.ok(
      res.some((r) => r.kind === 'country' && r.id === 'pl'),
      `Expected Poland match for "${q}"`,
    );
  }
});

test('search puts countries before metas', () => {
  const res = search('pol', countries, metas);
  assert.equal(res[0]?.kind, 'country');
  assert.equal(res[0]?.id, 'pl');
  assert.equal(res[1]?.kind, 'meta');
  assert.equal(res[1]?.id, 'pl-bollard');
});
