import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { useEffect, useState, type RefObject } from 'react';

// free OpenStreetMap vector tiles, no key (openfreemap.org)
const STYLE = { light: 'https://tiles.openfreemap.org/styles/positron', dark: 'https://tiles.openfreemap.org/styles/dark' };

// Vite bundles the tile worker; MapLibre 6 needs its url
maplibregl.setWorkerUrl(workerUrl);

export const isDark = () => document.documentElement.classList.contains('dark');

function useDarkMode(): boolean {
  const [dark, setDark] = useState(isDark);
  useEffect(() => {
    const obs = new MutationObserver(() => setDark(isDark()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);
  return dark;
}

// A globe that flattens when zooming in; German place names; rebuilt when light/dark changes.
// `map` is set once the style has loaded, so callers can add sources and layers right away.
export function useMap(ref: RefObject<HTMLDivElement | null>) {
  const dark = useDarkMode();
  const [map, setMap] = useState<maplibregl.Map | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    const m = new maplibregl.Map({
      container: ref.current,
      style: dark ? STYLE.dark : STYLE.light,
      center: [12, 30],
      zoom: 1.4,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
    });
    m.touchZoomRotate.disableRotation();
    m.on('style.load', () => {
      m.setProjection({ type: 'globe' });
      // a glowing atmosphere around the globe, fading out when zoomed in
      m.setSky({
        'sky-color': dark ? '#0b1526' : '#bfe3f5',
        'horizon-color': dark ? '#1e4b6e' : '#e8f4fb',
        'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0],
      });
      for (const layer of m.getStyle().layers) {
        if (layer.type === 'symbol' && m.getLayoutProperty(layer.id, 'text-field')) {
          m.setLayoutProperty(layer.id, 'text-field', ['coalesce', ['get', 'name:de'], ['get', 'name_en'], ['get', 'name']]);
        }
      }
    });
    m.once('load', () => setMap(m));
    return () => {
      setMap(null);
      m.remove();
    };
  }, [ref, dark]);
  return { map, dark };
}

// zoom at which the globe fills about 85 % of the free height (420 px across at zoom 1.4)
export const worldZoom = (map: maplibregl.Map, pad: { top: number; bottom: number }) =>
  Math.max(1, 1.4 + Math.log2(((map.getContainer().clientHeight - pad.top - pad.bottom) * 0.85) / 420));

// round photo pin for the map
export function photoPin(src: string, title: string, onClick: () => void): HTMLElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.title = title;
  el.className = 'block h-12 w-16 overflow-hidden rounded-xl border-[3px] border-white shadow-lg transition-transform hover:scale-125 dark:border-zinc-900';
  el.innerHTML = `<img src="${src}" alt="" class="h-full w-full object-cover" loading="lazy">`;
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    onClick();
  });
  return el;
}
