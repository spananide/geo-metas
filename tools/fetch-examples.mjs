// Finds an example photo on Wikimedia Commons for every meta without its own image:
// a file from "<topic> in <country>" categories (e.g. "Road signs in Kenya"), never the same file twice per country.
// Writes src/data/examples.json (meta id -> image). Files listed in tools/examples-reject.txt are skipped.
// Usage: node tools/fetch-examples.mjs            (keeps existing picks, fills gaps)
//        node tools/fetch-examples.mjs --redo     (picks everything again)
//        node tools/fetch-examples.mjs --search   (plates and road markings: pick again via Commons search first)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const OUT = 'src/data/examples.json';
const REJECT = 'tools/examples-reject.txt';
const API = 'https://commons.wikimedia.org/w/api.php';
const HEADERS = { 'User-Agent': 'Metawissen/1.0 (https://geo.spanani.de; mattisonnenschein@icloud.com)' };
const LICENSE_RE = /^(CC0|Public domain|PD|CC BY)/i;
const BAD_NAME = /map|karte|logo|flag|coat|wappen|diagram|chart|locator|svg|plan|scheme|icon|seal|emblem|stamp|banknote|coin/i;

// Commons names; "the X" variants are tried automatically
const NAMES = {
  eg: 'Egypt', al: 'Albania', as: 'American Samoa', vi: 'United States Virgin Islands', ad: 'Andorra', ar: 'Argentina',
  au: 'Australia', bd: 'Bangladesh', be: 'Belgium', bm: 'Bermuda', bt: 'Bhutan', bo: 'Bolivia', ba: 'Bosnia and Herzegovina',
  bw: 'Botswana', br: 'Brazil', bg: 'Bulgaria', cl: 'Chile', cr: 'Costa Rica', cw: 'Curaçao', dk: 'Denmark', de: 'Germany',
  do: 'Dominican Republic', ec: 'Ecuador', ee: 'Estonia', sz: 'Eswatini', fo: 'Faroe Islands', fi: 'Finland', fr: 'France',
  gh: 'Ghana', gi: 'Gibraltar', gr: 'Greece', gl: 'Greenland', gu: 'Guam', gt: 'Guatemala', hk: 'Hong Kong', in: 'India',
  id: 'Indonesia', im: 'Isle of Man', ie: 'Ireland', is: 'Iceland', il: 'Israel', it: 'Italy', jp: 'Japan', je: 'Jersey',
  jo: 'Jordan', kh: 'Cambodia', ca: 'Canada', kz: 'Kazakhstan', qa: 'Qatar', ke: 'Kenya', kg: 'Kyrgyzstan',
  cc: 'Cocos (Keeling) Islands', co: 'Colombia', hr: 'Croatia', la: 'Laos', ls: 'Lesotho', lv: 'Latvia', lb: 'Lebanon',
  li: 'Liechtenstein', lt: 'Lithuania', lu: 'Luxembourg', mo: 'Macau', mg: 'Madagascar', my: 'Malaysia', mt: 'Malta',
  mx: 'Mexico', mc: 'Monaco', mn: 'Mongolia', me: 'Montenegro', nz: 'New Zealand', nl: 'Netherlands', ng: 'Nigeria',
  mp: 'Northern Mariana Islands', mk: 'North Macedonia', no: 'Norway', om: 'Oman', at: 'Austria', ps: 'State of Palestine',
  pa: 'Panama', pe: 'Peru', ph: 'Philippines', pl: 'Poland', pt: 'Portugal', pr: 'Puerto Rico', re: 'Réunion', rw: 'Rwanda',
  ro: 'Romania', ru: 'Russia', sm: 'San Marino', st: 'São Tomé and Príncipe', se: 'Sweden', ch: 'Switzerland', sn: 'Senegal',
  rs: 'Serbia', sg: 'Singapore', sk: 'Slovakia', si: 'Slovenia', es: 'Spain', lk: 'Sri Lanka', za: 'South Africa',
  kr: 'South Korea', tw: 'Taiwan', th: 'Thailand', cz: 'Czech Republic', tn: 'Tunisia', tr: 'Turkey', ug: 'Uganda',
  ua: 'Ukraine', hu: 'Hungary', uy: 'Uruguay', va: 'Vatican City', ae: 'United Arab Emirates', us: 'United States',
  gb: 'United Kingdom', vn: 'Vietnam', cx: 'Christmas Island',
};

const GENERIC = ['Roads in X', 'Streets in X', 'Landscapes of X', 'Villages in X'];
const TOPICS = {
  kennzeichen: ['Vehicle registration plates of X', 'License plates of X', 'Automobiles in X'],
  poller: ['Bollards in X', 'Road delineators in X', 'Roads in X'],
  markierungen: ['Road markings in X', 'Roads in X'],
  schilder: ['Road signs in X', 'Warning signs in X', 'Street signs in X'],
  wegweiser: ['Direction signs in X', 'Road signs in X', 'Street signs in X'],
  chevrons: ['Road signs in X', 'Roads in X'],
  leitplanken: ['Guard rails in X', 'Roads in X'],
  masten: ['Utility poles in X', 'Power lines in X', 'Electricity pylons in X'],
  'google-car': ['Roads in X'],
  kamera: ['Roads in X'],
  sprache: ['Street signs in X', 'Shop signs in X', 'Signs in X'],
  'telefon-domain': ['Shop signs in X', 'Billboards in X', 'Signs in X'],
  architektur: ['Houses in X', 'Villages in X', 'Buildings in X'],
  vegetation: ['Trees in X', 'Forests of X', 'Landscapes of X'],
  landschaft: ['Landscapes of X', 'Mountains of X'],
  strassen: ['Roads in X', 'Streets in X'],
  fahrzeuge: ['Automobiles in X', 'Buses in X', 'Taxis in X', 'Motorcycles in X'],
  sonstiges: [],
};

// Commons full-text search finds the actual object better than broad categories
const SEARCH = {
  kennzeichen: ['X license plate', 'vehicle registration plate X', 'X number plate'],
  markierungen: ['X road markings', 'X road centre line', 'road in X'],
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (html) => String(html ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;

const cache = new Map();
const categoryFiles = (cat) =>
  files(cat, { generator: 'categorymembers', gcmtitle: `Category:${cat}`, gcmtype: 'file', gcmlimit: '100' });
const searchFiles = (q) =>
  files(`search:${q}`, { generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '30' });

async function files(key, gen) {
  if (cache.has(key)) return cache.get(key);
  const params = new URLSearchParams({
    action: 'query', format: 'json', ...gen, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '960',
    iiextmetadatafilter: 'LicenseShortName|Artist',
  });
  let found = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${API}?${params}`, { headers: HEADERS });
      if (res.status === 429) { await sleep(5000); continue; }
      const j = await res.json();
      found = Object.values(j.query?.pages ?? {})
        .sort((a, b) => (a.index ?? 0) - (b.index ?? 0)) // search relevance
        .map((p) => ({ title: p.title, ii: p.imageinfo?.[0] }))
        .filter(({ title, ii }) => {
          if (!ii || ii.mime !== 'image/jpeg' || ii.width < 800) return false;
          const ratio = ii.width / ii.height;
          if (ratio < 0.75 || ratio > 2.2) return false;
          if (BAD_NAME.test(title)) return false;
          return LICENSE_RE.test(ii.extmetadata?.LicenseShortName?.value ?? '');
        })
        .map(({ title, ii }) => ({
          title,
          image: {
            src: ii.thumburl,
            credit: strip(ii.extmetadata?.Artist?.value).slice(0, 80) || 'Unbekannt',
            license: ii.extmetadata.LicenseShortName.value,
            page: ii.descriptionurl,
          },
        }));
      break;
    } catch {
      await sleep(2000);
    }
  }
  await sleep(150);
  cache.set(key, found);
  return found;
}

const metas = [];
for (const f of readdirSync('src/data/metas').sort()) {
  const cc = f.replace('.json', '');
  for (const e of JSON.parse(readFileSync(`src/data/metas/${f}`, 'utf8'))) if (!e.image) metas.push({ ...e, country: cc });
}
const rejected = new Set(existsSync(REJECT) ? readFileSync(REJECT, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean) : []);
const old = existsSync(OUT) && !process.argv.includes('--redo') ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
const research = process.argv.includes('--search');
const out = {};
const usedByCountry = new Map();
const titleOf = (img) => decodeURIComponent(img.page.split('/wiki/')[1]).replace(/_/g, ' ');

// keep earlier picks that are still wanted and not rejected
for (const m of metas) {
  const img = old[m.id];
  if (research && SEARCH[m.category]) continue;
  if (img && !rejected.has(titleOf(img))) {
    out[m.id] = img;
    usedByCountry.set(m.country, (usedByCountry.get(m.country) ?? new Set()).add(img.page));
  }
}

let found = 0;
for (const [i, m] of metas.entries()) {
  if (out[m.id]) continue;
  const name = NAMES[m.country];
  if (!name) continue;
  const used = usedByCountry.get(m.country) ?? new Set();
  const cats = [...(TOPICS[m.category] ?? []), ...GENERIC].flatMap((c) => [c.replace('X', name), c.replace('X', `the ${name}`)]);
  const queries = (SEARCH[m.category] ?? []).map((q) => q.replace('X', name));
  for (const src of [...queries.map((q) => ({ q })), ...[...new Set(cats)].map((cat) => ({ cat }))]) {
    const list = (src.q ? await searchFiles(src.q) : await categoryFiles(src.cat)).filter((f) => !used.has(f.image.page) && !rejected.has(f.title));
    if (list.length === 0) continue;
    // search hits keep their relevance order, category files are spread per meta
    const pick = src.q ? list[0] : list.sort((a, b) => hash(a.title + m.id) - hash(b.title + m.id))[0];
    out[m.id] = pick.image;
    used.add(pick.image.page);
    usedByCountry.set(m.country, used);
    found++;
    break;
  }
  if (i % 25 === 0) {
    process.stdout.write(`${i}/${metas.length} `);
    writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  }
}
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`\n${Object.keys(out).length} of ${metas.length} metas without own photo have an example (${found} new).`);
