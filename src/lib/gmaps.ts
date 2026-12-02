import { useEffect, useState, type RefObject } from 'react';
import { GOOGLE_MAPS_KEY } from '../config.ts';

let loading: Promise<void> | null = null;

export function loadMaps(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const w = window as unknown as Record<string, () => void>;
    w.__gmReady = () => {
      Promise.all([google.maps.importLibrary('maps'), google.maps.importLibrary('geometry')]).then(() => resolve(), reject);
    };
    const s = document.createElement('script');
    const key = GOOGLE_MAPS_KEY ? `key=${GOOGLE_MAPS_KEY}&` : '';
    s.src = `https://maps.googleapis.com/maps/api/js?${key}v=weekly&loading=async&callback=__gmReady&language=de`;
    s.async = true;
    s.onerror = () => reject(new Error('Google Maps konnte nicht geladen werden.'));
    document.head.append(s);
  });
  return loading;
}

const DARK: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#1d1f23' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9ca3af' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1d1f23' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1216' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c2f35' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#3f444b' }] },
];
const LIGHT: google.maps.MapTypeStyle[] = [{ featureType: 'poi', stylers: [{ visibility: 'off' }] }];

export const isDark = () => document.documentElement.classList.contains('dark');

// Creates the map once the script is there; follows the site's light/dark mode.
export function useGoogleMap(ref: RefObject<HTMLDivElement | null>, opts: google.maps.MapOptions) {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    loadMaps().then(
      () => {
        if (!alive || !ref.current) return;
        // the world (256 px at zoom 0) must fill the height, else Google shows grey above the poles
        const minZoom = Math.max(2, Math.ceil(Math.log2(ref.current.clientHeight / 256)));
        const m = new google.maps.Map(ref.current, {
          center: { lat: 25, lng: 10 },
          zoom: minZoom,
          minZoom,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: 'greedy',
          clickableIcons: false,
          styles: isDark() ? DARK : LIGHT,
          ...opts,
        });
        setMap(m);
      },
      (e: Error) => alive && setError(e.message),
    );
    return () => {
      alive = false;
    };
    // the map is created once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!map) return;
    const obs = new MutationObserver(() => map.setOptions({ styles: isDark() ? DARK : LIGHT }));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, [map]);

  return { map, error };
}

// label points for territories missing from the Natural Earth outlines
export const EXTRA_POINTS: Record<string, [number, number]> = {
  gi: [-5.35, 36.14],
  cc: [96.87, -12.17],
  re: [55.53, -21.12],
  cx: [105.69, -10.49],
};

export type Geometry = { type: 'Polygon'; coordinates: number[][][] } | { type: 'MultiPolygon'; coordinates: number[][][][] };

export interface Outline {
  type: 'FeatureCollection';
  features: { type: 'Feature'; properties: { id?: string; cc?: string; de: string; name?: string; lx: number; ly: number }; geometry: Geometry }[];
}

let outlines: Promise<Outline> | null = null;
export const loadCountries = () => (outlines ??= fetch(`${import.meta.env.BASE_URL}geo/countries.json`).then((r) => r.json()));
export const loadRegions = (cc: string): Promise<Outline | null> =>
  fetch(`${import.meta.env.BASE_URL}geo/regions/${cc}.json`).then((r) => (r.ok ? r.json() : null), () => null);

// bounds of the biggest polygon (avoids boxes spanning the date line for Russia, USA, NZ)
export function mainBounds(geometry: Geometry): google.maps.LatLngBounds {
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const main = polys.reduce((a, b) => (b[0].length > a[0].length ? b : a), polys[0]);
  const bounds = new google.maps.LatLngBounds();
  for (const [lng, lat] of main?.[0] ?? []) bounds.extend({ lat, lng });
  return bounds;
}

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

export const thumb = (src: string, w = 250) => src.replace(/\/\d+px-/, `/${w}px-`);
