import type { Country, Meta } from '../types.ts';

export interface SearchResult {
  kind: 'country' | 'meta';
  id: string;
  label: string;
  sub: string;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();
}

export function search(
  q: string,
  countries: Country[],
  metas: Meta[],
  limit = 20,
): SearchResult[] {
  const qNorm = normalize(q);
  if (!qNorm) return [];

  const qRawTrim = q.trim().toLowerCase();
  const isPhoneQuery = /^(?:\+|00)?\d+$/.test(qRawTrim);
  const phoneQueryDigits = isPhoneQuery ? qRawTrim.replace(/^(?:\+|00)/, '') : '';
  const isShortLetters = qNorm.length <= 3 && /^[a-z]+$/.test(qNorm);

  const countryNameById = new Map<string, string>(countries.map((c) => [c.id, c.name]));
  const countryHits: SearchResult[] = [];

  for (const c of countries) {
    let matched = false;

    if (normalize(c.name).includes(qNorm)) {
      matched = true;
    } else if (c.aliases.some((alias) => normalize(alias).includes(qNorm))) {
      matched = true;
    } else if (isPhoneQuery && phoneQueryDigits.length > 0) {
      const phoneDigits = c.phone.replace(/\D/g, '');
      if (phoneDigits.startsWith(phoneQueryDigits)) {
        matched = true;
      }
    } else if (c.tld) {
      const tldLower = c.tld.toLowerCase();
      if (qRawTrim.startsWith('.') && tldLower.startsWith(qRawTrim)) {
        matched = true;
      } else if (isShortLetters && tldLower.slice(1) === qNorm) {
        matched = true;
      }
    }

    if (matched) {
      countryHits.push({
        kind: 'country',
        id: c.id,
        label: c.name,
        sub: [c.region, c.phone, c.tld].filter(Boolean).join(' · '),
      });
    }
  }

  const metaHits: SearchResult[] = [];
  for (const m of metas) {
    if (
      normalize(m.title).includes(qNorm) ||
      normalize(m.text).includes(qNorm)
    ) {
      metaHits.push({
        kind: 'meta',
        id: m.id,
        label: m.title,
        sub: countryNameById.get(m.country) ?? m.country,
      });
    }
  }

  return [...countryHits, ...metaHits].slice(0, limit);
}
