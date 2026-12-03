import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const dataDir = join(rootDir, 'src', 'data');
const metasDir = join(dataDir, 'metas');

const EXTRA_ADJECTIVES = {
  ad: ['andorran'],
  ae: ['emirat'],
  al: ['alban'],
  ar: ['argentin'],
  as: ['samoan'],
  at: ['österre'],
  au: ['austral'],
  ba: ['bosni', 'herzeg'],
  bd: ['banglad'],
  be: ['belgi'],
  bg: ['bulgar'],
  bo: ['boliv'],
  br: ['brasil'],
  bt: ['bhutan'],
  bw: ['botsw'],
  ca: ['kanad'],
  ch: ['schweiz'],
  cl: ['chilen'],
  co: ['kolumb'],
  cr: ['costa-ric'],
  cw: ['curaç'],
  cz: ['tschech'],
  de: ['deuts'],
  dk: ['dänis'],
  do: ['dominik'],
  ec: ['ecuad'],
  ee: ['estni'],
  eg: ['ägypt'],
  es: ['spani'],
  fi: ['finni'],
  fo: ['färö'],
  fr: ['französ'],
  gb: ['britis', 'großbrit'],
  gh: ['ghanai'],
  gl: ['grönl'],
  gr: ['griech'],
  gt: ['guatem'],
  hr: ['kroat'],
  hu: ['ungar'],
  id: ['indones'],
  ie: ['irisc'],
  il: ['israel'],
  in: ['indis'],
  is: ['isländ'],
  it: ['italien'],
  jp: ['japan'],
  jo: ['jordan'],
  ke: ['kenian'],
  kg: ['kirgis'],
  kh: ['kambods'],
  kr: ['korean', 'südkor'],
  kz: ['kasach'],
  la: ['laoti'],
  lb: ['liban'],
  li: ['liecht'],
  lk: ['sri-lank'],
  ls: ['lesoth'],
  lt: ['litau'],
  lu: ['luxem'],
  lv: ['letti'],
  mc: ['monegas'],
  me: ['montenegr'],
  mg: ['madagas'],
  mk: ['mazedon'],
  mn: ['mongol'],
  mt: ['malte'],
  mx: ['mexik'],
  my: ['malays'],
  ng: ['nigeri'],
  nl: ['niederl', 'hollän'],
  no: ['norweg'],
  nz: ['neuseel'],
  om: ['oman'],
  pa: ['panam'],
  pe: ['peruan'],
  ph: ['philip'],
  pl: ['polni'],
  pr: ['puerto-ric'],
  ps: ['paläst'],
  pt: ['portug'],
  qa: ['katar'],
  ro: ['rumän'],
  rs: ['serbi'],
  ru: ['russi'],
  rw: ['ruand'],
  se: ['schwed'],
  sg: ['singap'],
  si: ['slowen'],
  sk: ['slowak'],
  sm: ['marines'],
  sn: ['seneg'],
  sz: ['swasi'],
  th: ['thail'],
  tn: ['tunes'],
  tr: ['türkisch'],
  tw: ['taiwan'],
  ua: ['ukrain'],
  ug: ['ugand'],
  us: ['amerikan', 'us-amer'],
  uy: ['urugu'],
  va: ['vatikan'],
  vn: ['vietnam'],
  za: ['südafr'],
};

const ABBR_RE =
  /\b(?:z\.\s*B\.|u\.\s*a\.|d\.\s*h\.|v\.\s*a\.|o\.\s*ä\.|s\.\s*o\.|u\.\s*ä\.|e\.\s*V\.|v\.\s*Chr\.|n\.\s*Chr\.|ca\.|Nr\.|St\.|bzw\.|usw\.|etc\.|ggf\.|evtl\.|inkl\.|zzgl\.|max\.|min\.|Mio\.|Mrd\.|Jh\.|Dr\.|Prof\.|Str\.|Tel\.)/gi;

const FILLER_RE =
  /(in street\s*view|street-view|ein gutes merkmal|achte auf|dieses meta|nicht sicher geprüft|wie in der grafik|erkennst du|man erkennt|sieht man)/i;

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countSentences(text) {
  const masked = text.replace(ABBR_RE, (m) => m.replace(/\./g, '_'));
  const matches = masked.match(/[.!?](?=(?:[“"»)]*\s)|(?:[“"»)]*$))/g);
  return matches ? matches.length : 0;
}

function hasFiller(text) {
  return FILLER_RE.test(text);
}

function findForbiddenTerms(text, countryId, countryName) {
  const hits = [];
  const stems = [];
  if (countryName) {
    stems.push(countryName.slice(0, 5).toLowerCase());
  }
  if (EXTRA_ADJECTIVES[countryId]) {
    stems.push(...EXTRA_ADJECTIVES[countryId]);
  }
  for (const stem of new Set(stems)) {
    if (!stem) continue;
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(stem)}`, 'iu');
    const match = text.match(re);
    if (match) {
      hits.push(match[0]);
    }
  }
  return hits;
}

function deepEqual(a, b) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== typeof b) return false;
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    return a.every((v, i) => deepEqual(v, b[i]));
  }
  if (typeof a === 'object') {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length || !ka.every((k, i) => k === kb[i])) return false;
    return ka.every((k) => deepEqual(a[k], b[k]));
  }
  return false;
}

const problems = [];

if (!existsSync(metasDir)) {
  console.error('FEHLER: src/data/metas Verzeichnis fehlt.');
  process.exit(1);
}

const countries = JSON.parse(readFileSync(join(dataDir, 'countries.json'), 'utf8'));
const countryById = new Map(countries.map((c) => [c.id, c]));

const files = readdirSync(metasDir).filter((f) => f.endsWith('.json')).sort();
let totalMetas = 0;

for (const file of files) {
  const countryId = file.slice(0, -5);
  const country = countryById.get(countryId);
  const currRaw = readFileSync(join(metasDir, file), 'utf8');
  let curr;
  try {
    curr = JSON.parse(currRaw);
  } catch (err) {
    problems.push(`${file}: Aktuelles JSON ungültig (${err.message})`);
    continue;
  }

  let prevRaw;
  try {
    prevRaw = execFileSync('git', ['show', `HEAD:src/data/metas/${file}`], {
      cwd: rootDir,
      encoding: 'utf8',
    });
  } catch (err) {
    problems.push(`${file}: Konnte HEAD-Version nicht aus git laden (${err.message})`);
    continue;
  }

  let prev;
  try {
    prev = JSON.parse(prevRaw);
  } catch (err) {
    problems.push(`${file}: HEAD-JSON ungültig (${err.message})`);
    continue;
  }

  if (!Array.isArray(curr) || !Array.isArray(prev)) {
    problems.push(`${file}: Datei muss ein JSON-Array sein.`);
    continue;
  }

  if (curr.length !== prev.length) {
    problems.push(`${file}: Anzahl der Metas geändert (${prev.length} -> ${curr.length}).`);
    continue;
  }

  for (let i = 0; i < curr.length; i++) {
    const c = curr[i];
    const p = prev[i];
    const ctx = `${file}[${i}] (${p?.id ?? c?.id ?? '?'})`;
    totalMetas += 1;

    if (!c || typeof c !== 'object' || Array.isArray(c) || !p || typeof p !== 'object') {
      problems.push(`${ctx}: Eintrag muss ein Objekt sein.`);
      continue;
    }

    const cKeys = Object.keys(c);
    const pKeys = Object.keys(p);
    if (cKeys.length !== pKeys.length || !cKeys.every((k, idx) => k === pKeys[idx])) {
      problems.push(`${ctx}: Schlüssel oder Schlüsselreihenfolge geändert.`);
    } else {
      for (const key of pKeys) {
        if (key === 'text') continue;
        if (!deepEqual(c[key], p[key])) {
          problems.push(`${ctx}: Feld "${key}" wurde verändert.`);
        }
      }
    }

    const text = c.text;
    const oldText = p.text;

    if (typeof text !== 'string' || text.trim().length === 0) {
      problems.push(`${ctx}: "text" ist leer.`);
      continue;
    }

    if (text.length > 170) {
      problems.push(`${ctx}: "text" ist ${text.length} Zeichen lang (max 170).`);
    }

    const sentences = countSentences(text);
    if (sentences > 2) {
      problems.push(`${ctx}: "text" hat ${sentences} Sätze (max 2).`);
    }

    if (!c.region) {
      const hits = findForbiddenTerms(text, countryId, country?.name);
      if (hits.length > 0) {
        problems.push(`${ctx}: "text" enthält Länderbegriff/Adjektiv (${hits.join(', ')}).`);
      }
    }

    if (text === oldText) {
      if (oldText.length > 120 || hasFiller(oldText)) {
        problems.push(`${ctx}: "text" unverändert, obwohl alt > 120 Zeichen oder mit Fülltext.`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error(`FEHLER (${problems.length}):`);
  for (const p of problems) {
    console.error(`  - ${p}`);
  }
  process.exit(1);
}

console.log(`OK ${totalMetas} metas`);
