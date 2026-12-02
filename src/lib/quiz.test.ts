import assert from 'node:assert/strict';
import test from 'node:test';
import type { Country, Meta } from '../types.ts';
import { generateQuiz, mulberry32 } from './quiz.ts';

const countries: Country[] = [
  {
    id: 'de',
    name: 'Deutschland',
    aliases: ['Germany'],
    continent: 'europa',
    region: 'Mitteleuropa',
    coverage: 'offiziell',
    phone: '+49',
    tld: '.de',
    drivingSide: 'rechts',
    hemisphere: 'N',
    languages: ['Deutsch'],
    script: 'Latein',
    specialChars: ['ß'],
    pos: [500, 100],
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
    pos: [510, 110],
  },
  {
    id: 'ch',
    name: 'Schweiz',
    aliases: ['Switzerland'],
    continent: 'europa',
    region: 'Mitteleuropa',
    coverage: 'offiziell',
    phone: '+41',
    tld: '.ch',
    drivingSide: 'rechts',
    hemisphere: 'N',
    languages: ['Deutsch'],
    script: 'Latein',
    specialChars: [],
    pos: [495, 112],
  },
  {
    id: 'gb',
    name: 'Großbritannien',
    aliases: ['UK'],
    continent: 'europa',
    region: 'Westeuropa',
    coverage: 'offiziell',
    phone: '+44',
    tld: '.uk',
    drivingSide: 'links',
    hemisphere: 'N',
    languages: ['Englisch'],
    script: 'Latein',
    specialChars: [],
    pos: [460, 95],
  },
  {
    id: 'us',
    name: 'USA',
    aliases: ['United States'],
    continent: 'amerika',
    region: 'Nordamerika',
    coverage: 'offiziell',
    phone: '+1',
    tld: '.us',
    drivingSide: 'rechts',
    hemisphere: 'N',
    languages: ['Englisch'],
    script: 'Latein',
    specialChars: [],
    pos: [200, 120],
  },
  {
    id: 'ca',
    name: 'Kanada',
    aliases: ['Canada'],
    continent: 'amerika',
    region: 'Nordamerika',
    coverage: 'offiziell',
    phone: '+1',
    tld: '.ca',
    drivingSide: 'rechts',
    hemisphere: 'N',
    languages: ['Englisch', 'Französisch'],
    script: 'Latein',
    specialChars: [],
    pos: [200, 80],
  },
  {
    id: 'au',
    name: 'Australien',
    aliases: ['Australia'],
    continent: 'ozeanien',
    region: 'Ozeanien',
    coverage: 'offiziell',
    phone: '+61',
    tld: '.au',
    drivingSide: 'links',
    hemisphere: 'S',
    languages: ['Englisch'],
    script: 'Latein',
    specialChars: [],
    pos: [850, 360],
  },
];

const metas: Meta[] = [
  {
    id: 'de-plate',
    country: 'de',
    category: 'kennzeichen',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Weißes EU-Schild mit D',
    text: 'Deutschland trägt D im blauen Band.',
    confusions: [{ country: 'at', hint: 'Rot-weiß-roter Rand' }],
    visual: { type: 'plate', bg: '#ffffff', text: '#111111', band: 'eu', code: 'D' },
  },
  {
    id: 'at-plate',
    country: 'at',
    category: 'kennzeichen',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Rot-weiß-roter Rand',
    text: 'Österreich hat rote Streifen oben und unten.',
    visual: { type: 'plate', bg: '#ffffff', text: '#111111', band: 'eu', code: 'A' },
  },
  {
    id: 'ch-plate',
    country: 'ch',
    category: 'kennzeichen',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Kleines Vorderschild mit Wappen',
    text: 'Schweiz hat ein schmales vorderes Schild.',
    visual: { type: 'plate', bg: '#ffffff', text: '#111111' },
  },
  {
    id: 'gb-plate',
    country: 'gb',
    category: 'kennzeichen',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Hinten gelb, vorn weiß',
    text: 'Großbritannien hat gelbe Heckschilder.',
    visual: { type: 'plate', bg: '#ffffff', text: '#111111', rearBg: '#f7c600' },
  },
  {
    id: 'au-plate',
    country: 'au',
    category: 'kennzeichen',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Bundesstaat-Schilder',
    text: 'Australien nutzt verschiedene Staatsfarben.',
    visual: { type: 'plate', bg: '#f7c600', text: '#111111' },
  },
  {
    id: 'de-mark',
    country: 'de',
    category: 'markierungen',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Weiße Mittellinie',
    text: 'Deutschland hat weiße Linien.',
    visual: {
      type: 'marking',
      center: { color: '#ffffff', style: 'gestrichelt' },
      edge: { color: '#ffffff', style: 'durchgezogen' },
    },
  },
  {
    id: 'us-mark',
    country: 'us',
    category: 'markierungen',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Gelbe Mittellinie USA',
    text: 'USA nutzt gelbe Mittellinien.',
    visual: {
      type: 'marking',
      center: { color: '#f7c600', style: 'doppelt' },
      edge: { color: '#ffffff', style: 'durchgezogen' },
    },
  },
  {
    id: 'ca-mark',
    country: 'ca',
    category: 'markierungen',
    difficulty: 'einsteiger',
    reliability: 'sicher',
    title: 'Gelbe Mittellinie Kanada',
    text: 'Kanada nutzt ebenfalls gelbe Mittellinien.',
    visual: {
      type: 'marking',
      center: { color: '#f7c600', style: 'gestrichelt' },
      edge: { color: '#ffffff', style: 'durchgezogen' },
    },
  },
];

test('generateQuiz produces deterministic 4-option questions with valid answers', () => {
  const q1 = generateQuiz({
    types: ['meta-land', 'land-meta', 'vorwahl', 'domain', 'passt-nicht'],
    count: 10,
    metas,
    countries,
    allMetas: metas,
    rng: mulberry32(42),
  });
  const q2 = generateQuiz({
    types: ['meta-land', 'land-meta', 'vorwahl', 'domain', 'passt-nicht'],
    count: 10,
    metas,
    countries,
    allMetas: metas,
    rng: mulberry32(42),
  });

  assert.deepEqual(q1, q2);
  assert.ok(q1.length > 0);
  for (const q of q1) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map((o) => o.id)).size, 4);
    assert.ok(q.answer >= 0 && q.answer < 4);
  }
});

test('meta-land prefers confusion countries as distractors', () => {
  const q = generateQuiz({
    types: ['meta-land'],
    count: 1,
    metas: [metas[0]], // de-plate has confusion 'at'
    countries,
    allMetas: metas,
    rng: mulberry32(7),
  });
  assert.equal(q.length, 1);
  const optionIds = q[0].options.map((o) => o.id);
  assert.ok(optionIds.includes('de'));
  assert.ok(optionIds.includes('at'));
  assert.equal(q[0].options[q[0].answer].id, 'de');
});

test('vorwahl never uses shared phone numbers (+1) as target', () => {
  const q = generateQuiz({
    types: ['vorwahl'],
    count: 20,
    metas,
    countries,
    allMetas: metas,
    rng: mulberry32(99),
  });
  const targets = q.map((item) => item.countryId);
  assert.ok(!targets.includes('us'));
  assert.ok(!targets.includes('ca'));
  // Only 5 unique phones among countries with metas (de, at, ch, gb, au)
  assert.equal(q.length, 5);
  for (const item of q) {
    assert.equal(item.options[item.answer].id, item.countryId);
  }
});

test('passt-nicht picks a true odd-one-out country', () => {
  const q = generateQuiz({
    types: ['passt-nicht'],
    count: 5,
    metas,
    countries,
    allMetas: metas,
    rng: mulberry32(123),
  });
  assert.ok(q.length > 0);
  const countryById = new Map(countries.map((c) => [c.id, c]));
  for (const item of q) {
    const oddId = item.options[item.answer].id;
    const otherIds = item.options.filter((_, idx) => idx !== item.answer).map((o) => o.id);
    if (item.property === 'Fahrseite') {
      const oddSide = countryById.get(oddId)!.drivingSide;
      for (const id of otherIds) {
        assert.notEqual(countryById.get(id)!.drivingSide, oddSide);
      }
      assert.equal(new Set(otherIds.map((id) => countryById.get(id)!.drivingSide)).size, 1);
    } else if (item.property === 'Halbkugel') {
      assert.equal(countryById.get(oddId)!.hemisphere, 'S');
      for (const id of otherIds) {
        assert.equal(countryById.get(id)!.hemisphere, 'N');
      }
    }
  }
});

test('passt-nicht groups #f7c600 and #f2c200 as gelb using colorName', () => {
  const yellowCountries = countries.slice(0, 4); // de, at, ch, gb (all N hemisphere)
  const yellowMetas: Meta[] = [
    {
      id: 'de-p',
      country: 'de',
      category: 'kennzeichen',
      difficulty: 'einsteiger',
      reliability: 'sicher',
      title: 'Schild 1',
      text: 'Text 1',
      visual: { type: 'plate', bg: '#f7c600', text: '#111111' },
    },
    {
      id: 'at-p',
      country: 'at',
      category: 'kennzeichen',
      difficulty: 'einsteiger',
      reliability: 'sicher',
      title: 'Schild 2',
      text: 'Text 2',
      visual: { type: 'plate', bg: '#f2c200', text: '#111111' },
    },
    {
      id: 'ch-p',
      country: 'ch',
      category: 'kennzeichen',
      difficulty: 'einsteiger',
      reliability: 'sicher',
      title: 'Schild 3',
      text: 'Text 3',
      visual: { type: 'plate', bg: '#f7c600', text: '#111111' },
    },
    {
      id: 'gb-p',
      country: 'gb',
      category: 'kennzeichen',
      difficulty: 'einsteiger',
      reliability: 'sicher',
      title: 'Schild 4',
      text: 'Text 4',
      visual: { type: 'plate', bg: '#ffffff', text: '#111111' },
    },
  ];

  const questions = generateQuiz({
    types: ['passt-nicht'],
    count: 10,
    metas: yellowMetas,
    countries: yellowCountries,
    allMetas: yellowMetas,
    rng: mulberry32(11),
  });

  const plateQ = questions.find((q) => q.property === 'Kennzeichenfarbe');
  assert.ok(plateQ);
  assert.equal(plateQ.options[plateQ.answer].id, 'gb');
  assert.ok(plateQ.explain.includes('gelb'));
  assert.ok(plateQ.explain.includes('weiß'));
  assert.ok(!plateQ.explain.includes('#'));
});
