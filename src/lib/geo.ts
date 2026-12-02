// Pure geo helpers (no map library), shared by the map pages and tests.
// label points for territories missing from the Natural Earth outlines
export const EXTRA_POINTS: Record<string, [number, number]> = {
  gi: [-5.35, 36.14],
  cc: [96.87, -12.17],
  re: [55.53, -21.12],
  cx: [105.69, -10.49],
};

export type Geometry = { type: 'Polygon'; coordinates: number[][][] } | { type: 'MultiPolygon'; coordinates: number[][][][] };

export interface OutlineFeature {
  type: 'Feature';
  properties: { id?: string; cc?: string; de: string; name?: string; lx: number; ly: number; [k: string]: unknown };
  geometry: Geometry;
}
export interface Outline {
  type: 'FeatureCollection';
  features: OutlineFeature[];
}

let outlines: Promise<Outline> | null = null;
export const loadCountries = () => (outlines ??= fetch(`${import.meta.env.BASE_URL}geo/countries.json`).then((r) => r.json()));
export const loadRegions = (cc: string): Promise<Outline | null> =>
  fetch(`${import.meta.env.BASE_URL}geo/regions/${cc}.json`).then((r) => (r.ok ? r.json() : null), () => null);

// bounds of the biggest polygon (avoids boxes spanning the date line for Russia, USA, NZ)
export function mainBounds(geometry: Geometry): [[number, number], [number, number]] {
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const main = polys.reduce((a, b) => (b[0].length > a[0].length ? b : a), polys[0]);
  let [w, s, e, n] = [180, 90, -180, -90];
  for (const [lng, lat] of main[0]) {
    w = Math.min(w, lng);
    e = Math.max(e, lng);
    s = Math.min(s, lat);
    n = Math.max(n, lat);
  }
  return [[w, s], [e, n]];
}

export type Box = [[number, number], [number, number]];

export const extend = (b: Box, p: [number, number]): Box => {
  const [[w, s], [e, n]] = b;
  return [[Math.min(w, p[0]), Math.min(s, p[1])], [Math.max(e, p[0]), Math.max(n, p[1])]];
};

// point in polygon (ray casting) on GeoJSON rings
export function contains(geometry: Geometry, lng: number, lat: number): boolean {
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

// great-circle distance in km
export function km([lng1, lat1]: [number, number], [lng2, lat2]: [number, number]): number {
  const r = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

export const thumb = (src: string, w = 250) => src.replace(/\/\d+px-/, `/${w}px-`);
