import type { Country, Meta } from '../types.ts';
import { colorName } from './colors.ts';

export type QuizType = 'meta-land' | 'land-meta' | 'vorwahl' | 'domain' | 'passt-nicht';

export interface Question {
  type: QuizType;
  prompt: string;
  metaId?: string;
  countryId?: string;
  property?: string;
  options: { id: string; label: string }[];
  answer: number;
  explain: string;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

export function distractorCountries(
  target: Country,
  n: number,
  preferred: string[],
  rng: () => number,
  countries: Country[],
  countriesWithMetas: Set<string>,
  predicate?: (c: Country) => boolean,
): Country[] {
  const countryById = new Map(countries.map((c) => [c.id, c]));
  const picked: Country[] = [];
  const seen = new Set<string>([target.id]);

  const tryAdd = (c: Country | undefined): boolean => {
    if (!c || seen.has(c.id)) return false;
    if (predicate && !predicate(c)) return false;
    seen.add(c.id);
    picked.push(c);
    return picked.length >= n;
  };

  for (const id of shuffle(preferred, rng)) {
    if (tryAdd(countryById.get(id))) return picked;
  }

  const sameContinent = shuffle(
    countries.filter(
      (c) => c.continent === target.continent && countriesWithMetas.has(c.id),
    ),
    rng,
  );
  for (const c of sameContinent) {
    if (tryAdd(c)) return picked;
  }

  const anyWithMetas = shuffle(
    countries.filter((c) => countriesWithMetas.has(c.id)),
    rng,
  );
  for (const c of anyWithMetas) {
    if (tryAdd(c)) return picked;
  }

  if (predicate) {
    for (const c of shuffle(countries, rng)) {
      if (tryAdd(c)) return picked;
    }
  }

  return picked;
}

type PropertyKind = 'drivingSide' | 'hemisphere' | 'plateColor' | 'centerLine';

const PROPERTY_LABELS: Record<PropertyKind, string> = {
  drivingSide: 'Fahrseite',
  hemisphere: 'Halbkugel',
  plateColor: 'Kennzeichenfarbe',
  centerLine: 'Mittellinie',
};

export function generateQuiz(opts: {
  types: QuizType[];
  count: number;
  metas: Meta[];
  countries: Country[];
  allMetas: Meta[];
  rng: () => number;
}): Question[] {
  const { types, count, metas, countries, allMetas, rng } = opts;
  if (count <= 0 || types.length === 0 || metas.length === 0) return [];

  const countryById = new Map(countries.map((c) => [c.id, c]));
  const countriesWithMetas = new Set(allMetas.map((m) => m.country));
  const poolCountryIds = [...new Set(metas.map((m) => m.country))];
  const poolCountries = poolCountryIds
    .map((id) => countryById.get(id))
    .filter((c): c is Country => c !== undefined);

  const phoneCounts = new Map<string, number>();
  const tldCounts = new Map<string, number>();
  for (const c of countries) {
    if (c.phone) phoneCounts.set(c.phone, (phoneCounts.get(c.phone) ?? 0) + 1);
    if (c.tld) tldCounts.set(c.tld, (tldCounts.get(c.tld) ?? 0) + 1);
  }

  const metasByCat = new Map<string, Meta[]>();
  const firstPlateBg = new Map<string, string>();
  const firstMarkingCenter = new Map<string, string>();

  for (const m of allMetas) {
    const list = metasByCat.get(m.category);
    if (list) list.push(m);
    else metasByCat.set(m.category, [m]);

    if (
      m.category === 'kennzeichen' &&
      m.visual?.type === 'plate' &&
      !firstPlateBg.has(m.country)
    ) {
      firstPlateBg.set(m.country, m.visual.bg);
    }
    if (
      m.category === 'markierungen' &&
      m.visual?.type === 'marking' &&
      !firstMarkingCenter.has(m.country)
    ) {
      firstMarkingCenter.set(m.country, m.visual.center.color);
    }
  }

  const usedMetaIds = new Set<string>();
  const usedLandMetaCountries = new Set<string>();
  const usedVorwahlCountries = new Set<string>();
  const usedDomainCountries = new Set<string>();
  const usedPasstNichtKeys = new Set<string>();

  // a title true in several countries ("Weiße Linien") has no single answer
  const titleCountries = new Map<string, Set<string>>();
  for (const m of allMetas) titleCountries.set(m.title, (titleCountries.get(m.title) ?? new Set()).add(m.country));

  const buildMetaLand = (): Question | null => {
    const candidates = shuffle(
      metas.filter((m) => !usedMetaIds.has(m.id) && countryById.has(m.country) && titleCountries.get(m.title)!.size === 1),
      rng,
    );
    for (const m of candidates) {
      const target = countryById.get(m.country)!;
      const preferred = (m.confusions ?? []).map((cf) => cf.country);
      const distractors = distractorCountries(
        target,
        3,
        preferred,
        rng,
        countries,
        countriesWithMetas,
      );
      if (distractors.length < 3) continue;

      usedMetaIds.add(m.id);
      const rawOptions = shuffle([target, ...distractors], rng);
      const options = rawOptions.map((c) => ({ id: c.id, label: c.name }));
      const answer = options.findIndex((o) => o.id === target.id);
      return {
        type: 'meta-land',
        prompt: 'Aus welchem Land?',
        metaId: m.id,
        options,
        answer,
        explain: m.text,
      };
    }
    return null;
  };

  const buildLandMeta = (): Question | null => {
    const candidates = shuffle(
      metas.filter(
        (m) =>
          !usedMetaIds.has(m.id) &&
          !usedLandMetaCountries.has(m.country) &&
          countryById.has(m.country) &&
          titleCountries.get(m.title)!.size === 1,
      ),
      rng,
    );

    for (const m of candidates) {
      const targetCountry = countryById.get(m.country)!;
      const catMetas = (metasByCat.get(m.category) ?? []).filter(
        (other) => other.country !== m.country && other.id !== m.id && titleCountries.get(other.title)!.size === 1,
      );
      if (catMetas.length < 3) continue;

      const confusionSet = new Set((m.confusions ?? []).map((cf) => cf.country));
      const picked: Meta[] = [];
      const seenLabels = new Set<string>([m.title]);
      const seenCountries = new Set<string>([m.country]);

      const addFrom = (list: Meta[], uniqueCountry: boolean): boolean => {
        for (const other of shuffle(list, rng)) {
          if (picked.some((p) => p.id === other.id)) continue;
          if (seenLabels.has(other.title)) continue;
          if (uniqueCountry && seenCountries.has(other.country)) continue;
          seenLabels.add(other.title);
          seenCountries.add(other.country);
          picked.push(other);
          if (picked.length === 3) return true;
        }
        return false;
      };

      const confList = catMetas.filter((o) => confusionSet.has(o.country));
      const sameContList = catMetas.filter(
        (o) => countryById.get(o.country)?.continent === targetCountry.continent,
      );

      if (!addFrom(confList, true)) {
        if (!addFrom(sameContList, true)) {
          if (!addFrom(catMetas, true)) {
            addFrom(catMetas, false);
          }
        }
      }

      if (picked.length < 3) continue;

      usedMetaIds.add(m.id);
      usedLandMetaCountries.add(m.country);
      const rawOptions = shuffle([m, ...picked], rng);
      const options = rawOptions.map((item) => ({ id: item.id, label: item.title }));
      const answer = options.findIndex((o) => o.id === m.id);
      return {
        type: 'land-meta',
        prompt: `Was passt zu ${targetCountry.name}?`,
        countryId: targetCountry.id,
        options,
        answer,
        explain: m.text,
      };
    }
    return null;
  };

  const buildPhoneOrDomain = (kind: 'vorwahl' | 'domain'): Question | null => {
    const usedSet = kind === 'vorwahl' ? usedVorwahlCountries : usedDomainCountries;
    const candidates = shuffle(
      poolCountries.filter((c) => {
        if (usedSet.has(c.id)) return false;
        if (kind === 'vorwahl') {
          return Boolean(c.phone) && phoneCounts.get(c.phone) === 1;
        }
        return Boolean(c.tld) && tldCounts.get(c.tld) === 1;
      }),
      rng,
    );

    for (const target of candidates) {
      const distractors = distractorCountries(
        target,
        3,
        [],
        rng,
        countries,
        countriesWithMetas,
        (other) =>
          kind === 'vorwahl' ? other.phone !== target.phone : other.tld !== target.tld,
      );
      if (distractors.length < 3) continue;

      usedSet.add(target.id);
      const rawOptions = shuffle([target, ...distractors], rng);
      const options = rawOptions.map((c) => ({ id: c.id, label: c.name }));
      const answer = options.findIndex((o) => o.id === target.id);
      return {
        type: kind,
        prompt:
          kind === 'vorwahl'
            ? `Welches Land hat die Vorwahl ${target.phone}?`
            : `Welches Land hat die Domain ${target.tld}?`,
        countryId: target.id,
        options,
        answer,
        explain:
          kind === 'vorwahl'
            ? `${target.name}: ${target.phone}`
            : `${target.name}: ${target.tld}`,
      };
    }
    return null;
  };

  const getPropertyValue = (c: Country, prop: PropertyKind): string | null => {
    switch (prop) {
      case 'drivingSide':
        return c.drivingSide;
      case 'hemisphere':
        if (c.hemisphere === 'N') return 'Nord';
        if (c.hemisphere === 'S') return 'Süd';
        return null;
      case 'plateColor': {
        const hex = firstPlateBg.get(c.id);
        return hex ? colorName(hex) : null;
      }
      case 'centerLine': {
        const hex = firstMarkingCenter.get(c.id);
        return hex ? colorName(hex) : null;
      }
    }
  };

  const buildPasstNicht = (): Question | null => {
    const props = shuffle<PropertyKind>(
      ['drivingSide', 'hemisphere', 'plateColor', 'centerLine'],
      rng,
    );

    for (const prop of props) {
      const byVal = new Map<string, Country[]>();
      const valById = new Map<string, string>();
      for (const c of poolCountries) {
        const val = getPropertyValue(c, prop);
        if (!val) continue;
        valById.set(c.id, val);
        const list = byVal.get(val);
        if (list) list.push(c);
        else byVal.set(val, [c]);
      }

      const majorValues = [...byVal.entries()].filter(([, list]) => list.length >= 3);
      if (majorValues.length === 0) continue;

      const combos: { majorVal: string; majority: Country[]; odd: Country }[] = [];
      for (const [majorVal, majority] of majorValues) {
        for (const [otherVal, others] of byVal.entries()) {
          if (otherVal === majorVal) continue;
          for (const odd of others) {
            if (!usedPasstNichtKeys.has(`${prop}:${odd.id}`)) {
              combos.push({ majorVal, majority, odd });
            }
          }
        }
      }

      if (combos.length === 0) continue;
      const chosen = pickRandom(combos, rng);
      const three = shuffle(chosen.majority, rng).slice(0, 3);
      const rawOptions = shuffle([...three, chosen.odd], rng);
      const options = rawOptions.map((c) => ({ id: c.id, label: c.name }));
      const answer = options.findIndex((o) => o.id === chosen.odd.id);

      usedPasstNichtKeys.add(`${prop}:${chosen.odd.id}`);
      const propLabel = PROPERTY_LABELS[prop];
      return {
        type: 'passt-nicht',
        prompt: `Welches Land passt nicht? (${propLabel})`,
        property: propLabel,
        options,
        answer,
        explain: rawOptions
          .map((c) => `${c.name}: ${valById.get(c.id)}`)
          .join(' · '),
      };
    }
    return null;
  };

  const builders: Record<QuizType, () => Question | null> = {
    'meta-land': buildMetaLand,
    'land-meta': buildLandMeta,
    vorwahl: () => buildPhoneOrDomain('vorwahl'),
    domain: () => buildPhoneOrDomain('domain'),
    'passt-nicht': buildPasstNicht,
  };

  const questions: Question[] = [];
  let activeTypes = [...new Set(types)];

  while (questions.length < count && activeTypes.length > 0) {
    const chosenType = pickRandom(activeTypes, rng);
    const q = builders[chosenType]();
    if (q) {
      questions.push(q);
    } else {
      activeTypes = activeTypes.filter((t) => t !== chosenType);
    }
  }

  return questions;
}
