// Authoring helper: content/<wave>.mjs files call m(...) and this writes src/data/metas/<cc>.json.
// Usage: node tools/author.mjs content/europa.mjs [more files]
// ids are <cc>-<category>[-n] in authoring order, so keep the order of existing entries stable (learning progress hangs on ids).
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const D = { e: 'einsteiger', f: 'fortgeschritten', p: 'profi' };
const R = { s: 'sicher', m: 'meistens', u: 'unsicher' };
const byCountry = new Map();
const NAMES = Object.fromEntries(JSON.parse(readFileSync('src/data/countries.json', 'utf8')).map((c) => [c.id, c.name]));

globalThis.m = (cc, category, d, r, title, text, x = {}) => {
  const list = byCountry.get(cc) || [];
  byCountry.set(cc, list);
  const base = `${cc}-${category}${x.region ? '-' + x.region.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') : ''}`;
  const n = list.filter((e) => e.id === base || e.id.startsWith(base + '-') && /^\d+$/.test(e.id.slice(base.length + 1))).length;
  const e = { id: n ? `${base}-${n + 1}` : base, category };
  if (x.region) e.region = x.region;
  Object.assign(e, { difficulty: D[d], reliability: R[r], title, text });
  if (x.mn) e.mnemonic = x.mn;
  // hints are written as "Land: …"; the UI already shows the country, so drop that prefix
  if (x.cf) e.confusions = x.cf.map(([country, hint]) => ({ country, hint: hint.replace(/^[^:]{2,30}: /, (p) => p.slice(0, -2) === NAMES[country] ? '' : p).replace(/^./, (c) => c.toUpperCase()) }));
  if (x.v) e.visual = x.v;
  if (x.img) e.image = x.img;
  list.push(e);
};
globalThis.plate = (bg, text, band, code, sample, more = {}) => ({ type: 'plate', bg, text, ...(band ? { band } : {}), ...(code ? { code } : {}), ...(sample ? { sample } : {}), ...more });
globalThis.mark = (cc, cs, ec, es) => ({ type: 'marking', center: { color: cc, style: cs }, edge: { color: ec, style: es } });
globalThis.sign = (shape, bg, border, label) => ({ type: 'sign', shape, bg, border, ...(label ? { label } : {}) });
globalThis.bol = (body, reflector, more = {}) => ({ type: 'bollard', body, reflector, ...more });
globalThis.chev = (bg, fg) => ({ type: 'chevron', bg, fg });
globalThis.W = '#ffffff'; globalThis.K = '#111111'; globalThis.Y = '#f7c600'; globalThis.RED = '#d0021b'; globalThis.BLU = '#1f4fa0'; globalThis.GRN = '#1f7a3a'; globalThis.ORA = '#f28c00';

for (const f of process.argv.slice(2)) await import(pathToFileURL(resolve(f)).href);
for (const [cc, list] of byCountry) {
  const file = `src/data/metas/${cc}.json`;
  if (existsSync(file)) {
    // keep hand-written entries whose ids the wave file does not produce
    const ids = new Set(list.map((e) => e.id));
    const old = JSON.parse(readFileSync(file, 'utf8')).filter((e) => !ids.has(e.id));
    list.unshift(...old);
  }
  writeFileSync(file, JSON.stringify(list, null, 1) + '\n');
}
console.log([...byCountry].map(([cc, l]) => `${cc}:${l.length}`).join(' '));
