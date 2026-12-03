import * as maplibregl from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { photoSource } from '../components/Photo.tsx';
import { primaryBtn, secondaryBtn } from '../components/Runner.tsx';
import { countryById, trainPool } from '../data/index.ts';
import { contains, extend, EXTRA_POINTS, km, loadCountries, mainBounds, type Outline } from '../lib/geo.ts';
import { useMap, worldZoom } from '../lib/maps.ts';
import type { Meta } from '../types.ts';
import { addXp } from '../lib/useStore.ts';

const ROUNDS = 5;
const MAX = 5000;

function pickRounds(outline: Outline): Meta[] {
  const known = new Set(outline.features.map((f) => f.properties.id));
  const usable = trainPool.filter((m) => known.has(m.country) || EXTRA_POINTS[m.country]);
  const picked: Meta[] = [];
  while (picked.length < ROUNDS && picked.length < usable.length) {
    const m = usable[Math.floor(Math.random() * usable.length)];
    if (!picked.some((p) => p.country === m.country)) picked.push(m);
  }
  return picked;
}

// full points inside the right country, else fading with distance (about 1000 points at 2400 km)
export function score(km: number, inside: boolean): number {
  return inside ? MAX : Math.round(MAX * Math.exp(-km / 1500));
}

export default function Kartenspiel() {
  const box = useRef<HTMLDivElement | null>(null);
  const { map } = useMap(box);
  const [outline, setOutline] = useState<Outline | null>(null);
  const [rounds, setRounds] = useState<Meta[]>([]);
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState<[number, number] | null>(null);
  const [results, setResults] = useState<{ points: number; km: number }[]>([]);
  const revealed = results.length > i;
  const finished = rounds.length > 0 && i >= rounds.length;
  const meta = rounds[i];
  const answerShown = useRef(false);
  const panel = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.title = 'Kartenspiel · Metawissen';
    loadCountries().then((o) => {
      setOutline(o);
      setRounds(pickRounds(o));
    });
  }, []);

  const clearShapes = () => {
    const src = map?.getSource('answer') as maplibregl.GeoJSONSource | undefined;
    src?.setData({ type: 'FeatureCollection', features: [] });
    answerShown.current = false;
  };


  // whole globe, clear of the panel
  const showWorld = (m: maplibregl.Map, duration: number) => {
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    const padding = wide ? { top: 50, left: 20, right: 400, bottom: 20 } : { top: 50, left: 0, right: 0, bottom: (panel.current?.offsetHeight ?? 200) + 10 };
    m.flyTo({ center: [12, 30], zoom: worldZoom(m, padding), padding, duration });
  };

  // answer layers: country outline and the line from guess to answer
  useEffect(() => {
    if (!map) return;
    map.getCanvas().style.cursor = 'crosshair';
    map.addSource('answer', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'a-fill', type: 'fill', source: 'answer', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#0d9488', 'fill-opacity': 0.4 } });
    map.addLayer({ id: 'a-poly-line', type: 'line', source: 'answer', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'line-color': '#0d9488', 'line-width': 2 } });
    map.addLayer({ id: 'a-line', type: 'line', source: 'answer', filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-color': '#f97316', 'line-width': 3, 'line-dasharray': [2, 1] } });
    showWorld(map, 0);
  }, [map]);

  // tap to place the guess
  useEffect(() => {
    if (!map) return;
    const sub = map.on('click', (e) => {
      if (!revealed) setGuess([e.lngLat.lng, e.lngLat.lat]);
    });
    return () => sub.unsubscribe();
  }, [map, revealed]);

  useEffect(() => {
    if (!map || !guess) return;
    const mk = new maplibregl.Marker({ color: '#f97316' }).setLngLat(guess).addTo(map);
    return () => {
      mk.remove();
    };
  }, [map, guess]);

  const [target, setTarget] = useState<[number, number] | null>(null);
  useEffect(() => {
    if (!map || !target) return;
    const mk = new maplibregl.Marker({ color: '#0d9488' }).setLngLat(target).addTo(map);
    return () => {
      mk.remove();
    };
  }, [map, target]);

  const submit = () => {
    if (!map || !guess || !outline || !meta) return;
    const f = outline.features.find((x) => x.properties.id === meta.country);
    const t: [number, number] = f ? [f.properties.lx, f.properties.ly] : EXTRA_POINTS[meta.country];
    const inside = f ? contains(f.geometry, guess[0], guess[1]) : false;
    const dist = km(guess, t);
    const points = score(dist, inside || dist < 50);
    setResults((r) => [...r, { points, km: dist }]);
    setTarget(t);

    (map.getSource('answer') as maplibregl.GeoJSONSource).setData({
      type: 'FeatureCollection',
      features: [
        ...(f ? [{ type: 'Feature' as const, properties: {}, geometry: f.geometry }] : []),
        { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [guess, t] } },
      ],
    });
    answerShown.current = true;
    // keep guess and answer clear of the panel
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    const box = extend(f ? mainBounds(f.geometry) : [t, t], guess);
    map.fitBounds(box, {
      padding: wide ? { top: 60, left: 40, right: 420, bottom: 40 } : { top: 60, left: 30, right: 30, bottom: (panel.current?.offsetHeight ?? 260) + 20 },
      maxZoom: 7,
      duration: 1200,
    });
  };

  const next = () => {
    clearShapes();
    setGuess(null);
    if (i + 1 >= rounds.length) addXp(Math.round(results.reduce((n, r) => n + r.points, 0) / 1000));
    setI(i + 1);
    setTarget(null);
    if (map) showWorld(map, 1000);
  };

  const restart = () => {
    if (!outline) return;
    clearShapes();
    setTarget(null);
    setRounds(pickRounds(outline));
    setResults([]);
    setGuess(null);
    setI(0);
  };

  const total = results.reduce((n, r) => n + r.points, 0);
  const last = results[i];

  return (
    <div className="fixed inset-x-0 top-[61px] bottom-[calc(57px+env(safe-area-inset-bottom))] z-10 md:top-0 md:bottom-0 md:left-[232px]">
      <div className="absolute inset-0 bg-zinc-100 dark:bg-zinc-950">
        <div ref={box} className="h-full w-full" />
      </div>

      <div className="absolute top-2.5 right-2.5 z-10 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-zinc-900 shadow-md lg:right-[392px] dark:bg-zinc-900 dark:text-zinc-100">
        {finished ? 'Fertig' : `Foto ${i + 1}/${ROUNDS}`} · {total} Punkte
      </div>

      <aside ref={panel} className="absolute inset-x-0 bottom-0 z-10 max-h-[58%] overflow-y-auto rounded-t-3xl bg-white p-4 shadow-[0_-4px_24px_rgba(0,0,0,0.15)] lg:inset-y-0 lg:right-0 lg:left-auto lg:max-h-none lg:w-[380px] lg:rounded-none lg:border-l lg:border-zinc-200 lg:shadow-none dark:bg-zinc-950 dark:lg:border-zinc-800">
        {finished ? (
          <div className="space-y-4 text-center">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Kartenspiel</p>
            <p className="text-5xl font-bold text-accent tabular-nums dark:text-teal-400">{total}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">von {ROUNDS * MAX} Punkten</p>
            <button type="button" onClick={restart} className={primaryBtn}>Nochmal</button>
            <Link to="/" className={secondaryBtn}>Zur Startseite</Link>
          </div>
        ) : meta ? (
          <div className="space-y-3">
            <div className="flex gap-3 lg:block lg:space-y-3">
              <img src={meta.image!.src} alt="" className="aspect-[4/3] w-32 shrink-0 rounded-xl bg-zinc-100 object-cover sm:w-44 lg:w-full dark:bg-zinc-900" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-500 uppercase dark:text-zinc-400">Wo ist das?</p>
                <p className="mt-0.5 font-semibold leading-snug text-zinc-900 dark:text-zinc-100">{meta.title}</p>
                <p className="mt-1 truncate text-[11px] text-zinc-400">Foto: {meta.image!.credit} · {photoSource(meta.image!)}</p>
              </div>
            </div>
            {revealed && last ? (
              <>
                <div className="flex items-center justify-between rounded-2xl bg-teal-50 px-4 py-3 dark:bg-teal-950/40">
                  <span className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-100">
                    <Flag id={meta.country} className="text-xl" />
                    {countryById.get(meta.country)?.name}
                  </span>
                  <span className="text-right">
                    <span className="block text-lg font-bold text-accent tabular-nums dark:text-teal-400">+{last.points}</span>
                    <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">{last.points === MAX ? 'im Land' : `${Math.round(last.km)} km daneben`}</span>
                  </span>
                </div>
                <button type="button" onClick={next} className={primaryBtn}>{i + 1 >= rounds.length ? 'Ergebnis' : 'Nächstes Foto'}</button>
              </>
            ) : (
              <button type="button" disabled={!guess} onClick={submit} className={`${primaryBtn} disabled:opacity-40 disabled:shadow-none`}>
                {guess ? 'Raten' : 'Tippe auf die Karte'}
              </button>
            )}
          </div>
        ) : (
          <p className="text-sm text-zinc-500">Lädt …</p>
        )}
      </aside>
    </div>
  );
}
