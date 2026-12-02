import type { Country, Meta } from '../types.ts';

export interface Filter {
  continents: string[];
  categories: string[];
  difficulties: string[];
  reliabilities: string[];
  countries: string[];
}

export const EMPTY_FILTER: Filter = {
  continents: [],
  categories: [],
  difficulties: [],
  reliabilities: [],
  countries: [],
};

export function applyFilter(
  metas: Meta[],
  countryById: Map<string, Country>,
  f: Filter,
): Meta[] {
  const hasContinents = f.continents.length > 0;
  const hasCategories = f.categories.length > 0;
  const hasDifficulties = f.difficulties.length > 0;
  const hasReliabilities = f.reliabilities.length > 0;
  const hasCountries = f.countries.length > 0;

  if (
    !hasContinents &&
    !hasCategories &&
    !hasDifficulties &&
    !hasReliabilities &&
    !hasCountries
  ) {
    return metas;
  }

  const continents = new Set(f.continents);
  const categories = new Set(f.categories);
  const difficulties = new Set(f.difficulties);
  const reliabilities = new Set(f.reliabilities);
  const countries = new Set(f.countries);

  return metas.filter((m) => {
    if (hasCountries && !countries.has(m.country)) return false;
    if (hasContinents) {
      const country = countryById.get(m.country);
      if (!country || !continents.has(country.continent)) return false;
    }
    if (hasCategories && !categories.has(m.category)) return false;
    if (hasDifficulties && !difficulties.has(m.difficulty)) return false;
    if (hasReliabilities && !reliabilities.has(m.reliability)) return false;
    return true;
  });
}

function splitParam(p: URLSearchParams, key: string): string[] {
  const raw = p.get(key);
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function filterFromParams(p: URLSearchParams): Filter {
  return {
    continents: splitParam(p, 'k'),
    categories: splitParam(p, 'c'),
    difficulties: splitParam(p, 's'),
    reliabilities: splitParam(p, 'z'),
    countries: splitParam(p, 'l'),
  };
}

export function filterToParams(f: Filter): URLSearchParams {
  const p = new URLSearchParams();
  if (f.continents.length > 0) p.set('k', f.continents.join(','));
  if (f.categories.length > 0) p.set('c', f.categories.join(','));
  if (f.difficulties.length > 0) p.set('s', f.difficulties.join(','));
  if (f.reliabilities.length > 0) p.set('z', f.reliabilities.join(','));
  if (f.countries.length > 0) p.set('l', f.countries.join(','));
  return p;
}
