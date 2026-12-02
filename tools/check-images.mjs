import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const metasDir = join(rootDir, 'src', 'data', 'metas');

const HEADERS = { 'User-Agent': 'Metawissen/1.0 (https://geo.spanani.de)' };
const CONCURRENCY = 6;

const targets = [];

if (existsSync(metasDir)) {
  const files = readdirSync(metasDir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  for (const file of files) {
    const entries = JSON.parse(readFileSync(join(metasDir, file), 'utf8'));
    if (!Array.isArray(entries)) continue;
    for (const meta of entries) {
      if (meta?.image?.src) {
        targets.push({ id: meta.id ?? file, src: meta.image.src });
      }
    }
  }
}

const examplesFile = join(rootDir, 'src', 'data', 'examples.json');
if (existsSync(examplesFile)) {
  for (const [id, img] of Object.entries(JSON.parse(readFileSync(examplesFile, 'utf8')))) targets.push({ id, src: img.src });
}

async function checkOne(item) {
  try {
    let res = await fetch(item.src, { method: 'HEAD', headers: HEADERS });
    if (res.status !== 200) {
      await res.body?.cancel().catch(() => {});
      res = await fetch(item.src, { method: 'GET', headers: HEADERS });
    }
    const status = res.status;
    await res.body?.cancel().catch(() => {});
    if (status === 200) {
      return { ok: true };
    }
    return { ok: false, status, item };
  } catch (err) {
    return { ok: false, status: err?.message ?? 'network error', item };
  }
}

const failures = [];
let nextIndex = 0;
let okCount = 0;

async function worker() {
  while (nextIndex < targets.length) {
    const item = targets[nextIndex++];
    const result = await checkOne(item);
    if (result.ok) {
      okCount += 1;
    } else {
      failures.push(result);
    }
  }
}

const workerCount = Math.min(CONCURRENCY, targets.length);
await Promise.all(Array.from({ length: workerCount }, () => worker()));

console.log(`ok ${okCount} / ${targets.length}`);

if (failures.length > 0) {
  for (const f of failures) {
    console.error(`FAIL ${f.status} [${f.item.id}] ${f.item.src}`);
  }
  process.exit(1);
}
