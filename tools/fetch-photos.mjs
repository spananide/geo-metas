// Finds street-level candidate photos on Mapillary for each meta, renders numbered
// contact sheets for visual picking, and builds cropped WebP photos + src/data/photos.json.
// Usage: node tools/fetch-photos.mjs candidates <cc> [<cc> ...] [--redo]
//        node tools/fetch-photos.mjs candidates all [--redo]
//        node tools/fetch-photos.mjs build
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import Pbf from 'pbf';
import { VectorTile } from '@mapbox/vector-tile';
import sharp from 'sharp';

const API = 'https://graph.mapillary.com/';
const TILES_API = 'https://tiles.mapillary.com/maps/vtp/mly1_public/2';
const METAS_DIR = 'src/data/metas';
const COUNTRIES_GEO = 'public/geo/countries.json';
const REGIONS_GEO_DIR = 'public/geo/regions';
const CLASSES_FILE = 'tools/mapillary-classes.txt';
const QUERIES_FILE = 'tools/photo-queries.json';
const PICKS_FILE = 'tools/photo-picks.json';
const PHOTOS_JSON = 'src/data/photos.json';
const PHOTOS_DIR = 'public/photos';
const CACHE_DIR = '.photo-cache';
const SHEETS_DIR = '.photo-cache/sheets';
const TILES_DIR = '.photo-cache/tiles';
const SEEDS_DIR = '.photo-cache/seeds';

const MAX_CANDIDATES = 8;
const MAX_BOXES = 60;
const BOX_SIZE = 0.09; // 0.09 x 0.09 = 0.0081 sq deg (strictly < 0.01 limit)
const MAX_TILES = 80;
const MAX_SEEDS = 5000;
const MIN_DET_WIDTH = 0.03;
const CONCURRENCY = 64;
const PARALLEL_METAS = 24;
const PARALLEL_BOXES = 4; // map_features takes 1.5-7 s per call
const TILE_W = 480;
const TILE_H = 360;
const HEADER_H = 60;

// Copied from src/lib/geo.ts so this ESM script stays standalone without TS imports
const EXTRA_POINTS = {
  gi: [-5.35, 36.14],
  cc: [96.87, -12.17],
  re: [55.53, -21.12],
  cx: [105.69, -10.49],
};

const ROAD_OBJECTS = ['object--traffic-sign--front', 'object--traffic-sign--back', 'object--support--utility-pole', 'object--street-light'];

const SKIP_CATEGORIES =new Set(['google-car', 'kamera']);

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const round3 = (v) => Math.round(v * 1000) / 1000;
const round4 = (v) => Math.round(v * 10000) / 10000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const escapeXml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export function regionParts(region) {
  if (!region || typeof region !== 'string') return [];
  return region
    .replace(/\([^)]*\)/g, '')
    .split(' / ')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function lngLatToTile(lng, lat, z) {
  const n = 2 ** z;
  const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const latRad = (clampedLat * Math.PI) / 180;
  const x = Math.max(0, Math.min(n - 1, Math.floor(((lng + 180) / 360) * n)));
  const y = Math.max(
    0,
    Math.min(n - 1, Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n)),
  );
  return { x, y };
}

// Point in polygon (ray casting) on GeoJSON rings, copied from src/lib/geo.ts
export function pointInGeometry(geometry, lng, lat) {
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  return polys.some((rings) => {
    let inside = false;
    for (const ring of rings) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
      }
    }
    return inside;
  });
}

// Computes an integer 4:3 crop window centred on box, shifted (not shrunk) inside imgW x imgH
export function cropWindow(box, imgW, imgH) {
  const [bx0, by0, bx1, by1] = box;
  const bw = (bx1 - bx0) * imgW;
  const bh = (by1 - by0) * imgH;
  const desiredW = Math.max(bw * 3, bh * 3 * (4 / 3), imgW * 0.3);
  const maxW = Math.min(imgW, (imgH * 4) / 3);
  let width = Math.max(1, Math.min(imgW, Math.round(Math.min(desiredW, maxW))));
  let height = Math.max(1, Math.round((width * 3) / 4));
  if (height > imgH) {
    height = imgH;
    width = Math.max(1, Math.min(imgW, Math.round((height * 4) / 3)));
  }

  const cx = ((bx0 + bx1) / 2) * imgW;
  const cy = ((by0 + by1) / 2) * imgH;
  const left = Math.max(0, Math.min(imgW - width, Math.round(cx - width / 2)));
  const top = Math.max(0, Math.min(imgH - height, Math.round(cy - height / 2)));

  const clue = [
    round3(clamp01((bx0 * imgW - left) / width)),
    round3(clamp01((by0 * imgH - top) / height)),
    round3(clamp01((bx1 * imgW - left) / width)),
    round3(clamp01((by1 * imgH - top) / height)),
  ];
  return { left, top, width, height, clue };
}

function readToken() {
  const tokenPath = join(homedir(), '.mapillary-token');
  if (!existsSync(tokenPath)) throw new Error('Missing Mapillary token at ~/.mapillary-token');
  const token = readFileSync(tokenPath, 'utf8').trim();
  if (!token) throw new Error('Empty Mapillary token at ~/.mapillary-token');
  return token;
}

function createLimiter(limit) {
  let active = 0;
  const queue = [];
  const next = () => {
    if (active >= limit || queue.length === 0) return;
    active++;
    const { fn, resolve: res, reject: rej } = queue.shift();
    Promise.resolve()
      .then(fn)
      .then(res, rej)
      .finally(() => {
        active--;
        next();
      });
  };
  return (fn) =>
    new Promise((res, rej) => {
      queue.push({ fn, resolve: res, reject: rej });
      next();
    });
}

const runLimited = createLimiter(CONCURRENCY);

async function fetchWithRetry(url, mode, label) {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt > 0) await sleep(1000 * 2 ** (attempt - 1));
    try {
      const res = await runLimited(() => fetch(url, { signal: AbortSignal.timeout(25000) })); // Mapillary sometimes hangs 30 s+
      if (res.status === 429 || res.status >= 500) {
        await res.body?.cancel().catch(() => {});
        lastErr = new Error(`${label}: HTTP ${res.status}`);
        continue;
      }
      if (!res.ok) {
        const msg = mode === 'json' ? (await res.json().catch(() => null))?.error?.message : null;
        if (mode !== 'json') await res.body?.cancel().catch(() => {});
        throw new Error(`${label}: HTTP ${res.status}${msg ? ` (${msg})` : ''}`);
      }
      if (mode === 'buffer') return Buffer.from(await res.arrayBuffer());
      const json = await res.json();
      if (json?.error) throw new Error(`${label}: ${json.error.message ?? 'API error'}`);
      return json;
    } catch (err) {
      lastErr = err;
      // Only retry transient network errors or 429/5xx handled above
      if (err?.message?.startsWith(`${label}:`)) throw err;
    }
  }
  throw lastErr ?? new Error(`${label}: request failed`);
}

function makeApiClient(token) {
  const get = (pathAndQuery, label) => {
    const sep = pathAndQuery.includes('?') ? '&' : '?';
    return fetchWithRetry(`${API}${pathAndQuery}${sep}access_token=${encodeURIComponent(token)}`, 'json', label);
  };
  return {
    mapFeatures: (bbox, values) =>
      get(
        `map_features?fields=object_value,images&bbox=${bbox}&object_values=${encodeURIComponent(values.join(','))}&limit=20`,
        'map_features',
      ),
    imagesInBox: (bbox) =>
      get(`images?fields=id,sequence,is_pano,quality_score,captured_at,geometry&bbox=${bbox}&limit=50`, 'images'),
    imageInfo: (id) =>
      get(
        `${id}?fields=thumb_2048_url,thumb_1024_url,width,height,creator,captured_at,is_pano,sequence,geometry`,
        `image ${id}`,
      ),
    detections: (id) => get(`${id}/detections?fields=value,geometry`, `detections ${id}`),
    download: (url, label) => fetchWithRetry(url, 'buffer', label),
    coverageTile: async (z, x, y) => {
      try {
        return await fetchWithRetry(
          `${TILES_API}/${z}/${x}/${y}?access_token=${encodeURIComponent(token)}`,
          'buffer',
          `tile ${z}/${x}/${y}`,
        );
      } catch (err) {
        if (/\bHTTP 404\b/.test(err?.message ?? '')) return Buffer.alloc(0);
        throw err;
      }
    },
  };
}

function decodeDetectionBox(geomBase64) {
  if (!geomBase64) return null;
  const layer = new VectorTile(new Pbf(Buffer.from(geomBase64, 'base64'))).layers['mpy-or'];
  if (!layer || layer.length === 0) return null;
  const extent = layer.extent || 4096;
  let x0 = 1;
  let y0 = 1;
  let x1 = 0;
  let y1 = 0;
  for (let i = 0; i < layer.length; i++) {
    for (const ring of layer.feature(i).loadGeometry()) {
      for (const p of ring) {
        x0 = Math.min(x0, clamp01(p.x / extent));
        y0 = Math.min(y0, clamp01(p.y / extent));
        x1 = Math.max(x1, clamp01(p.x / extent));
        y1 = Math.max(y1, clamp01(p.y / extent));
      }
    }
  }
  return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null;
}

function matchesDetection(detValue, featureValue) {
  if (detValue === featureValue) return true;
  if (featureValue !== 'object--traffic-sign--front') return false;
  return (
    detValue.startsWith('regulatory--') ||
    detValue.startsWith('warning--') ||
    detValue.startsWith('information--') ||
    detValue.startsWith('complementary--')
  );
}

function buildCategoryDefaults() {
  const classes = existsSync(CLASSES_FILE)
    ? readFileSync(CLASSES_FILE, 'utf8')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
    : [];
  const chevrons = [
    ...new Set([
      ...classes.filter((c) => c.startsWith('complementary--chevron')),
      'complementary--chevron-left--g1',
      'complementary--chevron-right--g1',
      'complementary--chevron-left--g2',
      'complementary--chevron-right--g2',
    ]),
  ];
  return {
    masten: ['object--support--utility-pole'],
    sprache: ['object--sign--store', 'object--sign--advertisement', 'object--sign--information'],
    'telefon-domain': ['object--sign--store', 'object--sign--advertisement', 'object--sign--information'],
    wegweiser: ['object--traffic-sign--direction-front', 'information--general-directions--g1', 'information--motorway--g1'],
    chevrons,
    schilder: ['object--traffic-sign--front'],
  };
}

function loadGeoLookups() {
  const countries = JSON.parse(readFileSync(COUNTRIES_GEO, 'utf8'));
  const countryById = new Map(countries.features.map((f) => [String(f.properties?.id ?? '').toLowerCase(), f]));
  const regionsCache = new Map();
  const getRegions = (cc) => {
    if (!regionsCache.has(cc)) {
      const p = join(REGIONS_GEO_DIR, `${cc}.json`);
      regionsCache.set(cc, existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')).features : []);
    }
    return regionsCache.get(cc);
  };
  return { countryById, getRegions };
}

// query.regions (outline names) wins over the free-text meta.region, e.g. "Nordwestdeutschland"
function areaGeometries(cc, meta, geo, query) {
  const parts = new Set((query?.regions ?? regionParts(meta.region)).map((p) => p.toLowerCase()));
  if (parts.size > 0) {
    const matched = geo.getRegions(cc).filter((f) => {
      const de = String(f.properties?.de ?? '').toLowerCase();
      const name = String(f.properties?.name ?? '').toLowerCase();
      return parts.has(de) || parts.has(name);
    });
    if (matched.length > 0) {
      const regionNames = [...new Set(matched.map((f) => String(f.properties?.name ?? f.properties?.de ?? '').trim()).filter(Boolean))].sort();
      return { geometries: matched.map((f) => f.geometry), regionNames };
    }
  }
  const country = geo.countryById.get(cc);
  if (country) return { geometries: [country.geometry], regionNames: [] };
  const pt = EXTRA_POINTS[cc];
  if (!pt) return { geometries: [], regionNames: [] };
  const [lng, lat] = pt;
  return {
    geometries: [
      {
        type: 'Polygon',
        coordinates: [[[lng - 0.15, lat - 0.15], [lng + 0.15, lat - 0.15], [lng + 0.15, lat + 0.15], [lng - 0.15, lat + 0.15], [lng - 0.15, lat - 0.15]]],
      },
    ],
    regionNames: [],
  };
}

function geometryBounds(geometries) {
  let w = 180;
  let s = 90;
  let e = -180;
  let n = -90;
  for (const g of geometries) {
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const rings of polys) {
      for (const [lng, lat] of rings[0]) {
        w = Math.min(w, lng);
        e = Math.max(e, lng);
        s = Math.min(s, lat);
        n = Math.max(n, lat);
      }
    }
  }
  return [w, s, e, n];
}

const seedPromises = new Map();
const tilePromises = new Map();

function areaCacheKey(cc, regionNames) {
  if (!regionNames || regionNames.length === 0) return `${cc}-country`;
  const normalized = [...new Set(regionNames.map((r) => r.trim().toLowerCase()).filter(Boolean))].sort();
  if (normalized.length === 0) return `${cc}-country`;
  const slug = normalized.join('_').replace(/[<>:"/\\|?*\x00-\x1f\s]+/g, '_');
  if (slug.length <= 80) return `${cc}-${slug}`;
  const hash = createHash('sha1').update(normalized.join('\0')).digest('hex').slice(0, 10);
  return `${cc}-${slug.slice(0, 60)}-${hash}`;
}

function tileRangeForBounds(bounds, z) {
  const [w, s, e, n] = bounds;
  const tl = lngLatToTile(w, n, z);
  const br = lngLatToTile(e, s, z);
  const x0 = Math.min(tl.x, br.x);
  const x1 = Math.max(tl.x, br.x);
  const y0 = Math.min(tl.y, br.y);
  const y1 = Math.max(tl.y, br.y);
  return { z, x0, y0, x1, y1, count: (x1 - x0 + 1) * (y1 - y0 + 1) };
}

function selectTileRange(bounds) {
  for (const z of [7, 6, 5]) {
    const range = tileRangeForBounds(bounds, z);
    if (range.count <= MAX_TILES || z === 5) return range;
  }
}

async function loadCoverageTile(api, z, x, y) {
  const key = `${z}-${x}-${y}`;
  if (tilePromises.has(key)) return tilePromises.get(key);
  const promise = (async () => {
    const tilePath = join(TILES_DIR, `${key}.pbf`);
    if (existsSync(tilePath)) return readFileSync(tilePath);
    const buf = await api.coverageTile(z, x, y);
    mkdirSync(TILES_DIR, { recursive: true });
    writeFileSync(tilePath, buf);
    return buf;
  })().finally(() => {
    tilePromises.delete(key);
  });
  tilePromises.set(key, promise);
  return promise;
}

function extractTilePoints(buf, z, x, y, geometries) {
  if (!buf || buf.length === 0) return [];
  // z6+ tiles have photo routes (sequence), z5 only points (overview)
  const tile = new VectorTile(new Pbf(buf));
  const layer = tile.layers.sequence ?? tile.layers.overview;
  if (!layer) return [];
  const pts = [];
  for (let i = 0; i < layer.length; i++) {
    const geom = layer.feature(i).toGeoJSON(x, y, z).geometry;
    if (!geom) continue;
    const lines =
      geom.type === 'Point'
        ? [[geom.coordinates]]
        : geom.type === 'LineString'
        ? [geom.coordinates]
        : geom.type === 'MultiLineString'
          ? geom.coordinates
          : [];
    for (const line of lines) {
      for (const [lng, lat] of line) {
        if (geometries.some((g) => pointInGeometry(g, lng, lat))) {
          pts.push([Math.round(lng * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6]);
        }
      }
    }
  }
  return pts;
}

async function seedPoints(cc, geometries, bounds, api, regionNames = []) {
  const key = areaCacheKey(cc, regionNames);
  if (seedPromises.has(key)) return seedPromises.get(key);

  const promise = (async () => {
    const seedPath = join(SEEDS_DIR, `${key}.json`);
    if (existsSync(seedPath)) return JSON.parse(readFileSync(seedPath, 'utf8'));

    // across the date line (Russia, USA) the box would span the globe: use the biggest polygon only
    const polys = geometries.flatMap((g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates));
    const main = polys.reduce((a, b) => (b[0].length > a[0].length ? b : a), polys[0]);
    const tileBounds = bounds[2] - bounds[0] > 180 ? geometryBounds([{ type: 'Polygon', coordinates: main }]) : bounds;
    const { z, x0, y0, x1, y1 } = selectTileRange(tileBounds);
    const coords = [];
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) coords.push([x, y]);
    }
    const perTile = await Promise.all(
      coords.map(async ([x, y]) => extractTilePoints(await loadCoverageTile(api, z, x, y), z, x, y, geometries)),
    );
    const points = perTile.flat();
    if (points.length > MAX_SEEDS) {
      for (let i = 0; i < MAX_SEEDS; i++) {
        const j = i + Math.floor(Math.random() * (points.length - i));
        [points[i], points[j]] = [points[j], points[i]];
      }
      points.length = MAX_SEEDS;
    }
    mkdirSync(SEEDS_DIR, { recursive: true });
    writeFileSync(seedPath, JSON.stringify(points));
    return points;
  })();

  seedPromises.set(key, promise);
  try {
    return await promise;
  } catch (err) {
    seedPromises.delete(key);
    throw err;
  }
}

export function randomBoxInArea(geometries, bounds, seeds = []) {
  if (seeds && seeds.length > 0) {
    const [lng, lat] = seeds[Math.floor(Math.random() * seeds.length)];
    const half = BOX_SIZE / 2;
    const west = Math.max(-180, lng - half);
    const south = Math.max(-90, lat - half);
    const east = Math.min(180, lng + half);
    const north = Math.min(90, lat + half);
    return `${west.toFixed(6)},${south.toFixed(6)},${east.toFixed(6)},${north.toFixed(6)}`;
  }
  const [w, s, e, n] = bounds;
  for (let i = 0; i < 2000; i++) {
    const lng = w + Math.random() * (e - w);
    const lat = s + Math.random() * (n - s);
    if (geometries.some((g) => pointInGeometry(g, lng, lat))) {
      const east = Math.min(180, lng + BOX_SIZE);
      const north = Math.min(90, lat + BOX_SIZE);
      return `${lng.toFixed(6)},${lat.toFixed(6)},${east.toFixed(6)},${north.toFixed(6)}`;
    }
  }
  return null;
}

function toCandidateRecord(n, info, fallbackGeom, det) {
  const [lng, lat] = info.geometry?.coordinates ?? fallbackGeom?.coordinates ?? [null, null];
  return {
    n,
    imageId: String(info.id),
    sequence: info.sequence ? String(info.sequence) : null,
    creator: info.creator ?? null,
    capturedAt: info.captured_at ?? null,
    lng,
    lat,
    det: det ? det.map(round4) : null,
  };
}

async function pickFeatureCandidate(api, feature, seenImages, seenSequences) {
  const images = (feature.images?.data ?? []).filter((img) => img?.id && !seenImages.has(String(img.id))).slice(0, 3);
  if (images.length === 0) return null;

  const evaluated = await Promise.all(
    images.map(async (featImg) => {
      try {
        const info = await api.imageInfo(featImg.id);
        if (!info || info.is_pano || !info.thumb_1024_url) return null;
        if (info.sequence && seenSequences.has(String(info.sequence))) return null;
        const detRes = await api.detections(featImg.id);
        let bestBox = null;
        let bestArea = 0;
        for (const d of detRes.data ?? []) {
          if (!matchesDetection(d.value, feature.object_value)) continue;
          const box = decodeDetectionBox(d.geometry);
          if (!box) continue;
          const area = (box[2] - box[0]) * (box[3] - box[1]);
          if (area > bestArea) {
            bestArea = area;
            bestBox = box;
          }
        }
        if (!bestBox || bestBox[2] - bestBox[0] < MIN_DET_WIDTH) return null;
        return { info, fallbackGeom: featImg.geometry, box: bestBox, area: bestArea };
      } catch {
        return null;
      }
    }),
  );

  let best = null;
  for (const item of evaluated) {
    if (item && (!best || item.area > best.area)) best = item;
  }
  return best;
}

async function collectFeatureCandidates(api, geometries, bounds, values, seeds) {
  const candidates = [];
  const seenImages = new Set();
  const seenSequences = new Set();
  let boxesTried = 0;
  const pending = [];

  while (candidates.length < MAX_CANDIDATES && boxesTried < MAX_BOXES) {
    if (pending.length === 0) {
      const bboxes = Array.from({ length: PARALLEL_BOXES }, () => randomBoxInArea(geometries, bounds, seeds)).filter(Boolean);
      if (bboxes.length === 0) break;
      boxesTried += bboxes.length;
      pending.push(...(await Promise.all(bboxes.map((b) => api.mapFeatures(b, values).catch(() => ({}))))));
    }
    const res = pending.shift();
    for (const feature of res.data ?? []) {
      if (candidates.length >= MAX_CANDIDATES) break;
      const pick = await pickFeatureCandidate(api, feature, seenImages, seenSequences);
      if (!pick) continue;
      if (pick.info.sequence && seenSequences.has(String(pick.info.sequence))) continue;
      seenImages.add(String(pick.info.id));
      if (pick.info.sequence) seenSequences.add(String(pick.info.sequence));
      candidates.push({ info: pick.info, fallbackGeom: pick.fallbackGeom, det: pick.box });
    }
  }
  return { candidates, boxesTried };
}

async function collectSceneCandidates(api, geometries, bounds, seeds) {
  const candidates = [];
  const seenImages = new Set();
  const seenSequences = new Set();
  let boxesTried = 0;
  const pending = [];

  while (candidates.length < MAX_CANDIDATES && boxesTried < MAX_BOXES) {
    // only photos that see a road object, so no ski lifts, hikes or indoor shots
    if (pending.length === 0) {
      const bboxes = Array.from({ length: PARALLEL_BOXES }, () => randomBoxInArea(geometries, bounds, seeds)).filter(Boolean);
      if (bboxes.length === 0) break;
      boxesTried += bboxes.length;
      pending.push(...(await Promise.all(bboxes.map((b) => api.mapFeatures(b, ROAD_OBJECTS).catch(() => ({}))))));
    }
    const res = pending.shift();
    const sorted = (res.data ?? []).flatMap((f) => f.images?.data ?? [])
      .sort(() => Math.random() - 0.5)
      .slice(0, 5)
      .filter((img) => !img.is_pano && !seenImages.has(String(img.id)) && (!img.sequence || !seenSequences.has(String(img.sequence))))
      .sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0));
    for (const img of sorted) {
      try {
        const info = await api.imageInfo(img.id);
        if (!info || info.is_pano || !info.thumb_1024_url) continue;
        if (info.sequence && seenSequences.has(String(info.sequence))) continue;
        seenImages.add(String(info.id));
        if (info.sequence) seenSequences.add(String(info.sequence));
        candidates.push({ info, fallbackGeom: img.geometry, det: null });
        break; // at most one image per box
      } catch {
        continue;
      }
    }
  }
  return { candidates, boxesTried };
}

async function renderContactSheet(meta, candidates, metaCacheDir, sheetPath) {
  const width = TILE_W * 4;
  const height = HEADER_H + TILE_H * 2;
  const headerSvg = Buffer.from(
    `<svg width="${width}" height="${HEADER_H}" xmlns="http://www.w3.org/2000/svg">` +
      `<rect width="100%" height="100%" fill="#111"/>` +
      `<text x="18" y="39" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700">${escapeXml(meta.title)}</text>` +
      `</svg>`,
  );

  const composites = [{ input: headerSvg, left: 0, top: 0 }];
  for (let i = 0; i < candidates.length; i++) {
    const cand = candidates[i];
    const tx = (i % 4) * TILE_W;
    const ty = HEADER_H + Math.floor(i / 4) * TILE_H;
    const imgBuf = readFileSync(join(metaCacheDir, `${cand.n}.jpg`));
    const { data: tileImg, info } = await sharp(imgBuf)
      .resize(TILE_W, TILE_H, { fit: 'inside' })
      .toBuffer({ resolveWithObject: true });
    const padX = Math.floor((TILE_W - info.width) / 2);
    const padY = Math.floor((TILE_H - info.height) / 2);
    composites.push({ input: tileImg, left: tx + padX, top: ty + padY });

    if (cand.det) {
      const [x0, y0, x1, y1] = cand.det;
      const rx = Math.round(x0 * info.width);
      const ry = Math.round(y0 * info.height);
      const rw = Math.max(1, Math.round((x1 - x0) * info.width));
      const rh = Math.max(1, Math.round((y1 - y0) * info.height));
      const detSvg = Buffer.from(
        `<svg width="${info.width}" height="${info.height}" xmlns="http://www.w3.org/2000/svg">` +
          `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="none" stroke="#ffeb3b" stroke-width="3"/>` +
          `</svg>`,
      );
      composites.push({ input: detSvg, left: tx + padX, top: ty + padY });
    }

    const badgeSvg = Buffer.from(
      `<svg width="46" height="40" xmlns="http://www.w3.org/2000/svg">` +
        `<rect width="46" height="40" fill="#000"/>` +
        `<text x="23" y="29" text-anchor="middle" fill="#fff" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700">${cand.n}</text>` +
        `</svg>`,
    );
    composites.push({ input: badgeSvg, left: tx, top: ty });
  }

  await sharp({
    create: { width, height, channels: 3, background: { r: 22, g: 22, b: 22 } },
  })
    .composite(composites)
    .jpeg({ quality: 88 })
    .toFile(sheetPath);
}

async function runCandidates(args) {
  const redo = args.includes('--redo');
  const ccArgs = args.filter((a) => a !== '--redo').map((a) => a.toLowerCase());
  if (ccArgs.length === 0) throw new Error('Usage: node tools/fetch-photos.mjs candidates <cc|all> [--redo]');

  const countries = ccArgs.includes('all')
    ? readdirSync(METAS_DIR)
        .filter((f) => f.endsWith('.json'))
        .sort()
        .map((f) => f.slice(0, -5))
    : ccArgs;

  const token = readToken();
  const api = makeApiClient(token);
  const geo = loadGeoLookups();
  const defaults = buildCategoryDefaults();
  const customQueries = existsSync(QUERIES_FILE) ? JSON.parse(readFileSync(QUERIES_FILE, 'utf8')) : {};
  mkdirSync(SHEETS_DIR, { recursive: true });

  let done = 0;
  let empty = 0;
  const jobs = [];
  for (const cc of countries) {
    const metaFile = join(METAS_DIR, `${cc}.json`);
    if (!existsSync(metaFile)) throw new Error(`Unknown country code: ${cc}`);
    const metas = JSON.parse(readFileSync(metaFile, 'utf8'));

    for (const meta of metas) jobs.push([cc, meta]);
  }
  const work = async ([cc, meta]) => {
    {
      if (SKIP_CATEGORIES.has(meta.category)) return;
      const metaCacheDir = join(CACHE_DIR, meta.id);
      const candPath = join(metaCacheDir, 'candidates.json');
      if (!redo && existsSync(candPath)) return;
      const query = customQueries[meta.id];
      if (query?.skip) return;

      const { geometries, regionNames } = areaGeometries(cc, meta, geo, query);
      if (geometries.length === 0) throw new Error(`No search area geometry for ${meta.id}`);
      const bounds = geometryBounds(geometries);
      const values = query ? (query.values ?? []) : (defaults[meta.category] ?? []);
      const seeds = await seedPoints(cc, geometries, bounds, api, regionNames);

      const { candidates, boxesTried } =
        values.length > 0
          ? await collectFeatureCandidates(api, geometries, bounds, values, seeds)
          : await collectSceneCandidates(api, geometries, bounds, seeds);

      mkdirSync(metaCacheDir, { recursive: true });
      const records = [];
      for (let i = 0; i < candidates.length; i++) {
        const n = i + 1;
        const { info, fallbackGeom, det } = candidates[i];
        const jpg = await api.download(info.thumb_1024_url, `thumb ${info.id}`);
        writeFileSync(join(metaCacheDir, `${n}.jpg`), jpg);
        records.push(toCandidateRecord(n, info, fallbackGeom, det));
      }
      writeFileSync(candPath, JSON.stringify(records, null, 2) + '\n');
      await renderContactSheet(meta, records, metaCacheDir, join(SHEETS_DIR, `${meta.id}.jpg`));

      console.log(`${meta.id} ${records.length}/${MAX_CANDIDATES} (${boxesTried} boxes, ${seeds.length} seeds)`);
      done++;
      if (records.length === 0) empty++;
    }
  };
  await Promise.all(
    Array.from({ length: PARALLEL_METAS }, async () => {
      while (jobs.length) {
        const job = jobs.shift();
        await work(job).catch((err) => console.log(`${job[1].id} failed: ${err.message}`));
      }
    }),
  );
  console.log(`Done: ${done} metas processed, ${empty} with 0 candidates.`);
}

function clearOldMetaPhotos(metaId) {
  if (!existsSync(PHOTOS_DIR)) return;
  const re = new RegExp(`^${metaId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-\\d+\\.webp$`);
  for (const file of readdirSync(PHOTOS_DIR)) {
    if (re.test(file)) unlinkSync(join(PHOTOS_DIR, file));
  }
}

async function runBuild() {
  if (!existsSync(PICKS_FILE)) throw new Error(`Missing ${PICKS_FILE}`);
  const picks = JSON.parse(readFileSync(PICKS_FILE, 'utf8'));
  const existing = existsSync(PHOTOS_JSON) ? JSON.parse(readFileSync(PHOTOS_JSON, 'utf8')) : {};
  const hasWork = Object.values(picks).some((list) => Array.isArray(list) && list.length > 0);
  const api = hasWork ? makeApiClient(readToken()) : null;
  mkdirSync(PHOTOS_DIR, { recursive: true });

  for (const [metaId, list] of Object.entries(picks)) {
    clearOldMetaPhotos(metaId);
    if (!Array.isArray(list) || list.length === 0) {
      delete existing[metaId];
      continue;
    }

    const candPath = join(CACHE_DIR, metaId, 'candidates.json');
    const candidates = JSON.parse(readFileSync(candPath, 'utf8'));
    const byN = new Map(candidates.map((c) => [c.n, c]));
    const built = [];

    for (let i = 0; i < list.length; i++) {
      const k = i + 1;
      const pick = list[i];
      const cand = byN.get(pick.n);
      if (!cand) throw new Error(`${metaId}: candidate n=${pick.n} not found in candidates.json`);

      const info = await api.imageInfo(cand.imageId);
      const url = info.thumb_2048_url ?? info.thumb_1024_url;
      if (!url) throw new Error(`${metaId}: no thumb URL for image ${cand.imageId}`);
      const rawBuf = await api.download(url, `hi-res ${cand.imageId}`);
      const { data: normBuf, info: imgMeta } = await sharp(rawBuf).rotate().toBuffer({ resolveWithObject: true });

      const win = cropWindow(pick.box, imgMeta.width, imgMeta.height);
      const outName = `${metaId}-${k}.webp`;
      await sharp(normBuf)
        .extract({ left: win.left, top: win.top, width: win.width, height: win.height })
        .resize(960, 720, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 72 })
        .toFile(join(PHOTOS_DIR, outName));

      built.push({
        src: `photos/${outName}`,
        clue: win.clue,
        credit: info.creator?.username ?? cand.creator?.username ?? 'Unbekannt',
        license: 'CC BY-SA 4.0',
        page: `https://www.mapillary.com/app/?pKey=${cand.imageId}`,
      });
    }
    existing[metaId] = built;
  }

  const sorted = Object.fromEntries(Object.keys(existing).sort().map((k) => [k, existing[k]]));
  writeFileSync(PHOTOS_JSON, JSON.stringify(sorted, null, 2) + '\n');
  console.log(`Built ${Object.keys(sorted).length} metas into ${PHOTOS_JSON}.`);
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === 'candidates') {
    await runCandidates(rest);
  } else if (cmd === 'build') {
    await runBuild();
  } else {
    console.error('Usage: node tools/fetch-photos.mjs <candidates <cc|all> [--redo] | build>');
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err?.message ?? err);
    process.exit(1);
  });
}
