import type { Category, Country, Meta } from '../types.ts';
import rawCategories from './categories.json';
import rawCountries from './countries.json';

type RawMeta = Omit<Meta, 'country'>;

const metaModules = import.meta.glob<RawMeta[]>('./metas/*.json', {
  eager: true,
  import: 'default',
});

export const countries: Country[] = [...(rawCountries as Country[])].sort((a, b) =>
  a.name.localeCompare(b.name, 'de'),
);

export const countryById = new Map<string, Country>(countries.map((c) => [c.id, c]));

export const categories: Category[] = [...(rawCategories as Category[])].sort(
  (a, b) => a.order - b.order,
);

export const categoryById = new Map<string, Category>(categories.map((c) => [c.id, c]));

export const metas: Meta[] = [];
export const metasByCountry = new Map<string, Meta[]>();
export const metasByCategory = new Map<string, Meta[]>();

for (const [path, entries] of Object.entries(metaModules).sort(([a], [b]) =>
  a.localeCompare(b),
)) {
  const match = path.match(/\/([^/]+)\.json$/);
  if (!match) continue;
  const countryId = match[1];
  const countryMetas: Meta[] = [];
  for (const entry of entries) {
    const meta: Meta = { ...entry, country: countryId };
    metas.push(meta);
    countryMetas.push(meta);
    const catList = metasByCategory.get(meta.category);
    if (catList) {
      catList.push(meta);
    } else {
      metasByCategory.set(meta.category, [meta]);
    }
  }
  metasByCountry.set(countryId, countryMetas);
}

let worldPromise: Promise<Record<string, string>> | undefined;

export function loadWorld(): Promise<Record<string, string>> {
  if (!worldPromise) {
    worldPromise = import('./world.json').then(
      (mod) => mod.default as Record<string, string>,
    );
  }
  return worldPromise;
}
