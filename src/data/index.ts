import type { Category, Country, Meta, MetaImage } from '../types.ts';
import { uniqueTitleMetas } from '../lib/lessons.ts';
import { trainingPool } from '../lib/training.ts';
import rawCategories from './categories.json';
import rawCountries from './countries.json';
import rawPhotos from './photos.json';

type RawMeta = Omit<Meta, 'country'>;

const BASE = import.meta.env?.BASE_URL ?? '/';
const photosById = rawPhotos as unknown as Record<string, MetaImage[]>;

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
    const mapped = photosById[meta.id];
    if (mapped?.length) {
      meta.photos = mapped.map((p) => ({ ...p, src: BASE + p.src, source: 'mapillary' }));
    } else {
      meta.photos = meta.image ? [meta.image] : [];
    }
    meta.image = meta.photos[0] ?? null;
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

// Global order = order of new flashcards: easy and certain first, countries mixed (stable hash, not alphabetical).
const RANK: Record<string, number> = { einsteiger: 0, fortgeschritten: 1, profi: 2, sicher: 0, meistens: 1, unsicher: 2 };
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
metas.sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty] || RANK[a.reliability] - RANK[b.reliability] || hash(a.id) - hash(b.id));

let worldPromise: Promise<Record<string, string>> | undefined;

export function loadWorld(): Promise<Record<string, string>> {
  if (!worldPromise) {
    worldPromise = import('./world.json').then(
      (mod) => mod.default as Record<string, string>,
    );
  }
  return worldPromise;
}

// Flashcards and progress only use metas whose title is unique to one country:
// "Weiße Linien" or "Englisch" are true in many countries and can't be answered with "Welches Land?".
export const cardMetas: Meta[] = uniqueTitleMetas(metas);
export const cardMetasByCountry = new Map<string, Meta[]>();
for (const m of cardMetas) cardMetasByCountry.set(m.country, [...(cardMetasByCountry.get(m.country) ?? []), m]);

export const metaById = new Map<string, Meta>(metas.map((m) => [m.id, m]));
export const cardMetaIds = new Set(cardMetas.map((m) => m.id));
export const trainPool = trainingPool(cardMetas);
