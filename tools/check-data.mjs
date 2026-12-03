import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const dataDir = join(rootDir, 'src', 'data');
const metasDir = join(dataDir, 'metas');

const strict = process.argv.includes('--strict');

const CONTINENTS = ['europa', 'amerika', 'asien', 'ozeanien', 'afrika'];
const COVERAGES = new Set(['offiziell', 'teilweise', 'nur-trekker', 'unsicher']);
const DRIVING_SIDES = new Set(['rechts', 'links']);
const HEMISPHERES = new Set(['N', 'S', 'beide']);
const DIFFICULTIES = new Set(['einsteiger', 'fortgeschritten', 'profi']);
const RELIABILITIES = new Set(['sicher', 'meistens', 'unsicher']);
const LINE_STYLES = new Set(['durchgezogen', 'gestrichelt', 'doppelt', 'keine']);
const PLATE_SHAPES = new Set(['lang', 'kurz', 'us']);
const BOLLARD_SHAPES = new Set(['rund', 'eckig', 'flach']);
const SIGN_SHAPES = new Set(['dreieck', 'kreis', 'raute', 'rechteck', 'achteck']);
const ALLOWED_META_KEYS = new Set([
  'id',
  'category',
  'region',
  'difficulty',
  'reliability',
  'title',
  'text',
  'mnemonic',
  'confusions',
  'visual',
  'image',
  'source',
]);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const IMAGE_KEYS = ['src', 'credit', 'license', 'page'];
const IMAGE_LICENSE_RE = /^(CC0|Public domain|PD|CC BY)/i;

const errors = [];
const warnings = [];

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isStringArray(v) {
  return Array.isArray(v) && v.every((x) => typeof x === 'string');
}

function isColor(v) {
  return typeof v === 'string' && HEX_COLOR_RE.test(v);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function titleContainsTerm(title, term) {
  const clean = term.trim();
  if (!clean) return false;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(clean)}(?![\\p{L}\\p{N}])`, 'iu');
  return re.test(title);
}

function readJson(filePath, label) {
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch (err) {
    errors.push(`${label}: JSON konnte nicht gelesen werden (${err.message})`);
    return null;
  }
}

const countries = readJson(join(dataDir, 'countries.json'), 'countries.json');
const categories = readJson(join(dataDir, 'categories.json'), 'categories.json');

const countryById = new Map();
if (!Array.isArray(countries)) {
  errors.push('countries.json: Muss ein Array sein.');
} else {
  for (let i = 0; i < countries.length; i++) {
    const c = countries[i];
    const ctx = `countries.json[${i}]${c && c.id ? ` (${c.id})` : ''}`;
    if (!c || typeof c !== 'object' || Array.isArray(c)) {
      errors.push(`${ctx}: Eintrag muss ein Objekt sein.`);
      continue;
    }
    if (!isNonEmptyString(c.id)) {
      errors.push(`${ctx}: "id" muss ein nicht-leerer String sein.`);
    } else if (countryById.has(c.id)) {
      errors.push(`${ctx}: Doppelte Länder-ID "${c.id}".`);
    } else {
      countryById.set(c.id, c);
    }
    if (!isNonEmptyString(c.name)) errors.push(`${ctx}: "name" fehlt oder ist leer.`);
    if (!isStringArray(c.aliases)) errors.push(`${ctx}: "aliases" muss ein String-Array sein.`);
    if (!CONTINENTS.includes(c.continent)) {
      errors.push(`${ctx}: Ungültiger Kontinent "${c.continent}".`);
    }
    if (typeof c.region !== 'string') errors.push(`${ctx}: "region" muss ein String sein.`);
    if (!COVERAGES.has(c.coverage)) {
      errors.push(`${ctx}: Ungültige Coverage "${c.coverage}".`);
    }
    if (typeof c.phone !== 'string') errors.push(`${ctx}: "phone" muss ein String sein.`);
    if (typeof c.tld !== 'string') errors.push(`${ctx}: "tld" muss ein String sein.`);
    if (!DRIVING_SIDES.has(c.drivingSide)) {
      errors.push(`${ctx}: Ungültige Fahrseite "${c.drivingSide}".`);
    }
    if (!HEMISPHERES.has(c.hemisphere)) {
      errors.push(`${ctx}: Ungültige Halbkugel "${c.hemisphere}".`);
    }
    if (!isStringArray(c.languages)) errors.push(`${ctx}: "languages" muss ein String-Array sein.`);
    if (typeof c.script !== 'string') errors.push(`${ctx}: "script" muss ein String sein.`);
    if (!isStringArray(c.specialChars)) {
      errors.push(`${ctx}: "specialChars" muss ein String-Array sein.`);
    }
    if (
      !Array.isArray(c.pos) ||
      c.pos.length !== 2 ||
      typeof c.pos[0] !== 'number' ||
      !Number.isFinite(c.pos[0]) ||
      typeof c.pos[1] !== 'number' ||
      !Number.isFinite(c.pos[1])
    ) {
      errors.push(`${ctx}: "pos" muss ein Tupel aus zwei Zahlen sein.`);
    }
  }
}

const categoryById = new Map();
if (!Array.isArray(categories)) {
  errors.push('categories.json: Muss ein Array sein.');
} else {
  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i];
    const ctx = `categories.json[${i}]${cat && cat.id ? ` (${cat.id})` : ''}`;
    if (!cat || typeof cat !== 'object' || Array.isArray(cat)) {
      errors.push(`${ctx}: Eintrag muss ein Objekt sein.`);
      continue;
    }
    if (!isNonEmptyString(cat.id)) {
      errors.push(`${ctx}: "id" muss ein nicht-leerer String sein.`);
    } else if (categoryById.has(cat.id)) {
      errors.push(`${ctx}: Doppelte Kategorie-ID "${cat.id}".`);
    } else {
      categoryById.set(cat.id, cat);
    }
    if (!isNonEmptyString(cat.name)) errors.push(`${ctx}: "name" fehlt oder ist leer.`);
    if (typeof cat.description !== 'string') errors.push(`${ctx}: "description" muss ein String sein.`);
    if (typeof cat.order !== 'number' || !Number.isFinite(cat.order)) {
      errors.push(`${ctx}: "order" muss eine Zahl sein.`);
    }
    if (typeof cat.core !== 'boolean') errors.push(`${ctx}: "core" muss ein Boolean sein.`);
  }
}

function validateVisual(v, ctx) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) {
    errors.push(`${ctx}: "visual" muss ein Objekt sein.`);
    return;
  }
  switch (v.type) {
    case 'plate': {
      if (!isColor(v.bg)) errors.push(`${ctx}: visual.bg muss eine Hex-Farbe sein.`);
      if (!isColor(v.text)) errors.push(`${ctx}: visual.text muss eine Hex-Farbe sein.`);
      if (v.band !== undefined && v.band !== 'eu' && !isColor(v.band)) {
        errors.push(`${ctx}: visual.band muss "eu" oder eine Hex-Farbe sein.`);
      }
      if (v.code !== undefined && typeof v.code !== 'string') {
        errors.push(`${ctx}: visual.code muss ein String sein.`);
      }
      if (v.sample !== undefined && typeof v.sample !== 'string') {
        errors.push(`${ctx}: visual.sample muss ein String sein.`);
      }
      if (v.rearBg !== undefined && !isColor(v.rearBg)) {
        errors.push(`${ctx}: visual.rearBg muss eine Hex-Farbe sein.`);
      }
      if (v.shape !== undefined && !PLATE_SHAPES.has(v.shape)) {
        errors.push(`${ctx}: visual.shape "${v.shape}" ist ungültig.`);
      }
      if (v.top !== undefined && !isColor(v.top)) {
        errors.push(`${ctx}: visual.top muss eine Hex-Farbe sein.`);
      }
      if (v.topText !== undefined && typeof v.topText !== 'string') {
        errors.push(`${ctx}: visual.topText muss ein String sein.`);
      }
      break;
    }
    case 'bollard': {
      if (!isColor(v.body)) errors.push(`${ctx}: visual.body muss eine Hex-Farbe sein.`);
      if (!isColor(v.reflector)) errors.push(`${ctx}: visual.reflector muss eine Hex-Farbe sein.`);
      if (v.cap !== undefined && !isColor(v.cap)) {
        errors.push(`${ctx}: visual.cap muss eine Hex-Farbe sein.`);
      }
      if (v.band !== undefined && !isColor(v.band)) {
        errors.push(`${ctx}: visual.band muss eine Hex-Farbe sein.`);
      }
      if (v.shape !== undefined && !BOLLARD_SHAPES.has(v.shape)) {
        errors.push(`${ctx}: visual.shape "${v.shape}" ist ungültig.`);
      }
      break;
    }
    case 'marking': {
      for (const side of ['center', 'edge']) {
        const line = v[side];
        if (!line || typeof line !== 'object' || Array.isArray(line)) {
          errors.push(`${ctx}: visual.${side} muss ein Objekt sein.`);
          continue;
        }
        if (!isColor(line.color)) {
          errors.push(`${ctx}: visual.${side}.color muss eine Hex-Farbe sein.`);
        }
        if (!LINE_STYLES.has(line.style)) {
          errors.push(`${ctx}: visual.${side}.style "${line.style}" ist ungültig.`);
        }
      }
      break;
    }
    case 'sign': {
      if (!SIGN_SHAPES.has(v.shape)) {
        errors.push(`${ctx}: visual.shape "${v.shape}" ist ungültig.`);
      }
      if (!isColor(v.bg)) errors.push(`${ctx}: visual.bg muss eine Hex-Farbe sein.`);
      if (!isColor(v.border)) errors.push(`${ctx}: visual.border muss eine Hex-Farbe sein.`);
      if (v.label !== undefined && typeof v.label !== 'string') {
        errors.push(`${ctx}: visual.label muss ein String sein.`);
      }
      break;
    }
    case 'chevron': {
      if (!isColor(v.bg)) errors.push(`${ctx}: visual.bg muss eine Hex-Farbe sein.`);
      if (!isColor(v.fg)) errors.push(`${ctx}: visual.fg muss eine Hex-Farbe sein.`);
      break;
    }
    default:
      errors.push(`${ctx}: Unbekannter visual.type "${v.type}".`);
  }
}

const seenMetaIds = new Set();
const seenImageSrcs = new Map();
const categoriesByCountry = new Map();
const metasPerContinent = Object.fromEntries(CONTINENTS.map((c) => [c, 0]));
let totalMetas = 0;

if (existsSync(metasDir)) {
  const files = readdirSync(metasDir).sort();
  for (const file of files) {
    if (!file.endsWith('.json')) {
      errors.push(`metas/${file}: Unerwartete Datei ohne .json-Endung.`);
      continue;
    }
    const countryId = file.slice(0, -5);
    const country = countryById.get(countryId);
    if (!country) {
      errors.push(`metas/${file}: Unbekannte Länder-ID "${countryId}".`);
    }
    const entries = readJson(join(metasDir, file), `metas/${file}`);
    if (!Array.isArray(entries)) {
      if (entries !== null) errors.push(`metas/${file}: Muss ein Array sein.`);
      continue;
    }
    const catSet = categoriesByCountry.get(countryId) ?? new Set();
    categoriesByCountry.set(countryId, catSet);

    for (let i = 0; i < entries.length; i++) {
      const m = entries[i];
      const ctx = `metas/${file}[${i}]${m && m.id ? ` (${m.id})` : ''}`;
      if (!m || typeof m !== 'object' || Array.isArray(m)) {
        errors.push(`${ctx}: Eintrag muss ein Objekt sein.`);
        continue;
      }

      for (const key of Object.keys(m)) {
        if (!ALLOWED_META_KEYS.has(key)) {
          errors.push(`${ctx}: Unbekanntes Feld "${key}".`);
        }
      }

      if (!isNonEmptyString(m.id)) {
        errors.push(`${ctx}: "id" muss ein nicht-leerer String sein.`);
      } else {
        if (!m.id.startsWith(`${countryId}-`)) {
          errors.push(`${ctx}: "id" muss mit "${countryId}-" beginnen.`);
        }
        if (seenMetaIds.has(m.id)) {
          errors.push(`${ctx}: Doppelte Meta-ID "${m.id}".`);
        } else {
          seenMetaIds.add(m.id);
        }
      }

      if (!isNonEmptyString(m.category) || !categoryById.has(m.category)) {
        errors.push(`${ctx}: Unbekannte Kategorie "${m.category}".`);
      } else {
        catSet.add(m.category);
      }

      if (!DIFFICULTIES.has(m.difficulty)) {
        errors.push(`${ctx}: Ungültige difficulty "${m.difficulty}".`);
      }
      if (!RELIABILITIES.has(m.reliability)) {
        errors.push(`${ctx}: Ungültige reliability "${m.reliability}".`);
      }
      if (!isNonEmptyString(m.title)) {
        errors.push(`${ctx}: "title" muss ein nicht-leerer String sein.`);
      } else {
        if (country) {
          if (titleContainsTerm(m.title, country.name)) {
            errors.push(`${ctx}: "title" darf den eigenen Ländernamen "${country.name}" nicht enthalten.`);
          }
          if (Array.isArray(country.aliases)) {
            for (const alias of country.aliases) {
              if (typeof alias === 'string' && alias.trim().length >= 4 && titleContainsTerm(m.title, alias)) {
                errors.push(`${ctx}: "title" darf den eigenen Alias "${alias}" nicht enthalten.`);
              }
            }
          }
        }
        if (isNonEmptyString(m.region) && titleContainsTerm(m.title, m.region)) {
          errors.push(`${ctx}: "title" darf die eigene Region "${m.region}" nicht enthalten.`);
        }
      }
      if (!isNonEmptyString(m.text)) {
        errors.push(`${ctx}: "text" muss ein nicht-leerer String sein.`);
      }

      if (m.region !== undefined && m.region !== null && !isNonEmptyString(m.region)) {
        errors.push(`${ctx}: "region" muss null oder ein nicht-leerer String sein.`);
      }
      if (m.mnemonic !== undefined && typeof m.mnemonic !== 'string') {
        errors.push(`${ctx}: "mnemonic" muss ein String sein.`);
      }

      if (m.confusions !== undefined) {
        if (!Array.isArray(m.confusions)) {
          errors.push(`${ctx}: "confusions" muss ein Array sein.`);
        } else {
          for (let j = 0; j < m.confusions.length; j++) {
            const cf = m.confusions[j];
            if (!cf || typeof cf !== 'object' || Array.isArray(cf)) {
              errors.push(`${ctx}: confusions[${j}] muss ein Objekt sein.`);
              continue;
            }
            if (!isNonEmptyString(cf.country) || !countryById.has(cf.country)) {
              errors.push(`${ctx}: confusions[${j}].country "${cf.country}" ist unbekannt.`);
            } else if (cf.country === countryId) {
              errors.push(`${ctx}: confusions[${j}].country darf nicht das eigene Land sein.`);
            }
            if (!isNonEmptyString(cf.hint)) {
              errors.push(`${ctx}: confusions[${j}].hint muss ein nicht-leerer String sein.`);
            }
          }
        }
      }

      if (m.image !== undefined && m.image !== null) {
        if (typeof m.image !== 'object' || Array.isArray(m.image)) {
          errors.push(`${ctx}: "image" muss null oder ein Objekt sein.`);
        } else {
          const keys = Object.keys(m.image);
          const hasExactKeys =
            keys.length === IMAGE_KEYS.length &&
            IMAGE_KEYS.every((k) => Object.prototype.hasOwnProperty.call(m.image, k));
          if (!hasExactKeys) {
            errors.push(`${ctx}: "image" muss genau die Felder src, credit, license, page enthalten.`);
          } else {
            for (const k of IMAGE_KEYS) {
              if (!isNonEmptyString(m.image[k])) {
                errors.push(`${ctx}: image.${k} muss ein nicht-leerer String sein.`);
              }
            }
            if (
              typeof m.image.src === 'string' &&
              !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(m.image.src)
            ) {
              errors.push(`${ctx}: image.src muss auf upload.wikimedia.org oder thumb.wikimedia.org liegen.`);
            }
            if (
              typeof m.image.page === 'string' &&
              !m.image.page.startsWith('https://commons.wikimedia.org/wiki/File:')
            ) {
              errors.push(
                `${ctx}: image.page muss mit "https://commons.wikimedia.org/wiki/File:" beginnen.`,
              );
            }
            if (typeof m.image.license === 'string' && !IMAGE_LICENSE_RE.test(m.image.license)) {
              errors.push(
                `${ctx}: image.license "${m.image.license}" muss mit CC0, Public domain, PD oder CC BY beginnen.`,
              );
            }
            if (isNonEmptyString(m.image.src)) {
              const prevId = seenImageSrcs.get(m.image.src);
              if (prevId) {
                errors.push(
                  `${ctx}: image.src "${m.image.src}" wird bereits von "${prevId}" verwendet.`,
                );
              } else {
                seenImageSrcs.set(m.image.src, m.id || ctx);
              }
            }
          }
        }
      }

      if (m.source !== undefined) {
        if (typeof m.source !== 'string' || !m.source.startsWith('https://')) {
          errors.push(`${ctx}: "source" muss ein String sein, der mit "https://" beginnt.`);
        }
      }

      if (m.visual !== undefined) {
        validateVisual(m.visual, ctx);
      }

      totalMetas += 1;
      if (country && metasPerContinent[country.continent] !== undefined) {
        metasPerContinent[country.continent] += 1;
      }
    }
  }
} else {
  errors.push('src/data/metas Verzeichnis fehlt.');
}

// Core coverage check for all countries with coverage === 'offiziell'
const coreCategories = [...categoryById.values()].filter((c) => c.core).map((c) => c.id);
const missingCore = [];
for (const c of countryById.values()) {
  if (c.coverage !== 'offiziell') continue;
  const present = categoriesByCountry.get(c.id) ?? new Set();
  const missing = coreCategories.filter((catId) => !present.has(catId));
  if (missing.length > 0) {
    missingCore.push(`${c.id} (${missing.join(', ')})`);
  }
}

if (missingCore.length > 0) {
  const msg = `Fehlende Kern-Kategorien bei ${missingCore.length} offiziellen Ländern: ${missingCore.join('; ')}`;
  if (strict) {
    errors.push(msg);
  } else {
    warnings.push(msg);
  }
}

// Mapillary photos (src/data/photos.json)
const PHOTO_SRC_RE = /^photos\/[a-z0-9-]+-\d\.webp$/;
const photosFile = join(dataDir, 'photos.json');
if (existsSync(photosFile)) {
  const photos = readJson(photosFile, 'photos.json');
  if (!photos || typeof photos !== 'object' || Array.isArray(photos)) {
    if (photos !== null) errors.push('photos.json: Muss ein Objekt sein.');
  } else {
    for (const [id, entries] of Object.entries(photos)) {
      const ctx = `photos.json (${id})`;
      if (!seenMetaIds.has(id)) {
        errors.push(`${ctx}: Unbekannte Meta-ID.`);
      }
      if (!Array.isArray(entries)) {
        errors.push(`${ctx}: Muss ein Array sein.`);
        continue;
      }
      for (let i = 0; i < entries.length; i++) {
        const p = entries[i];
        const pCtx = `${ctx}[${i}]`;
        if (!p || typeof p !== 'object' || Array.isArray(p)) {
          errors.push(`${pCtx}: Eintrag muss ein Objekt sein.`);
          continue;
        }
        if (typeof p.src !== 'string' || !PHOTO_SRC_RE.test(p.src)) {
          errors.push(`${pCtx}: src muss auf "photos/<id>-<n>.webp" passen.`);
        } else if (!existsSync(join(rootDir, 'public', p.src))) {
          errors.push(`${pCtx}: Datei "public/${p.src}" fehlt.`);
        }
        if (
          !Array.isArray(p.clue) ||
          p.clue.length !== 4 ||
          !p.clue.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1) ||
          p.clue[2] <= p.clue[0] ||
          p.clue[3] <= p.clue[1]
        ) {
          errors.push(`${pCtx}: clue muss [x0, y0, x1, y1] im Bereich 0..1 mit x1 > x0 und y1 > y0 sein.`);
        }
        if (!isNonEmptyString(p.credit)) {
          errors.push(`${pCtx}: credit muss ein nicht-leerer String sein.`);
        }
        if (!isNonEmptyString(p.license)) {
          errors.push(`${pCtx}: license muss ein nicht-leerer String sein.`);
        }
        if (typeof p.page !== 'string' || !p.page.startsWith('https://www.mapillary.com/')) {
          errors.push(`${pCtx}: page muss mit "https://www.mapillary.com/" beginnen.`);
        }
      }
    }
  }
}

// region guides (src/data/regions.json): ids from UNITS in src/lib/lessons.ts, valid country codes, short Schnellcheck
const unitIds = [...readFileSync(join(dataDir, '..', 'lib', 'lessons.ts'), 'utf8').matchAll(/\{ id: '([^']+)', name: '/g)].map((m) => m[1]);
const regionsGuide = readJson(join(dataDir, 'regions.json'), 'regions.json') ?? {};
const knownCountries = new Set((countries ?? []).map((c) => c.id));
for (const id of unitIds) if (!regionsGuide[id]) errors.push(`regions.json: Region "${id}" fehlt.`);
for (const [id, r] of Object.entries(regionsGuide)) {
  if (!unitIds.includes(id)) errors.push(`regions.json: unbekannte Region "${id}".`);
  if (!isNonEmptyString(r.intro)) errors.push(`regions.json (${id}): "intro" fehlt.`);
  if (!Array.isArray(r.quick) || r.quick.length < 1 || r.quick.length > 6) errors.push(`regions.json (${id}): 1–6 Schnellcheck-Zeilen.`);
  for (const q of r.quick ?? []) for (const c of q.c ?? []) if (!knownCountries.has(c)) errors.push(`regions.json (${id}): unbekanntes Land "${c}".`);
  if (!Array.isArray(r.sources) || !r.sources.every((s) => /^https:\/\//.test(s))) errors.push(`regions.json (${id}): Quellen müssen https-Links sein.`);
}

if (warnings.length > 0) {
  console.warn(`WARNUNGEN (${warnings.length}):`);
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error(`FEHLER (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
}

const perCont = CONTINENTS.map((c) => `${c}: ${metasPerContinent[c]}`).join(', ');
console.log(`Zusammenfassung: ${countryById.size} Länder, ${totalMetas} Metas (${perCont})`);

if (errors.length > 0) {
  process.exit(1);
}
