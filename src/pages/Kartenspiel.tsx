import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { primaryBtn, secondaryBtn } from '../components/Runner.tsx';
import { countryById, trainPool } from '../data/index.ts';
import { contains, EXTRA_POINTS, loadCountries, mainBounds, useGoogleMap, type Geometry, type Outline } from '../lib/gmaps.ts';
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
  const { map, error } = useGoogleMap(box, { draggableCursor: 'crosshair' });
  const [outline, setOutline] = useState<Outline | null>(null);
  const [rounds, setRounds] = useState<Meta[]>([]);
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState<google.maps.LatLngLiteral | null>(null);
  const [results, setResults] = useState<{ points: number; km: number }[]>([]);
  const revealed = results.length > i;
  const finished = rounds.length > 0 && i >= rounds.length;
  const meta = rounds[i];
  const shapes = useRef<(google.maps.Marker | google.maps.Polyline | google.maps.Data)[]>([]);
  const panel = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.title = 'Kartenspiel · Metawissen';
    loadCountries().then((o) => {
      setOutline(o);
      setRounds(pickRounds(o));
    });
  }, []);

  const clearShapes = () => {
    shapes.current.forEach((s) => s.setMap(null));
    shapes.current = [];
  };

  // tap to place the guess
  useEffect(() => {
    if (!map) return;
    const h = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!revealed && e.latLng) setGuess(e.latLng.toJSON());
    });
    return () => h.remove();
  }, [map, revealed]);

  useEffect(() => {
    if (!map || !guess || revealed) return;
    const mk = new google.maps.Marker({ map, position: guess });
    return () => mk.setMap(null);
  }, [map, guess, revealed]);

  const submit = () => {
    if (!map || !guess || !outline || !meta) return;
    const f = outline.features.find((x) => x.properties.id === meta.country);
    const target = f ? { lat: f.properties.ly, lng: f.properties.lx } : { lat: EXTRA_POINTS[meta.country][1], lng: EXTRA_POINTS[meta.country][0] };
    const inside = f ? contains(f.geometry as Geometry, guess.lng, guess.lat) : false;
    const km = google.maps.geometry.spherical.computeDistanceBetween(guess, target) / 1000;
    const points = score(km, inside || km < 50);
    setResults((r) => [...r, { points, km }]);

    clearShapes();
    const layer = new google.maps.Data({ map });
    if (f) layer.addGeoJson({ type: 'FeatureCollection', features: [f] });
    layer.setStyle({ fillColor: '#0d9488', fillOpacity: 0.35, strokeColor: '#0d9488', strokeWeight: 2, clickable: false });
    shapes.current.push(
      layer,
      new google.maps.Marker({ map, position: guess }),
      new google.maps.Marker({ map, position: target, icon: { path: google.maps.SymbolPath.CIRCLE, scale: 8, fillColor: '#0d9488', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2 } }),
      new google.maps.Polyline({ map, path: [guess, target], geodesic: true, strokeColor: '#f97316', strokeWeight: 3, strokeOpacity: 0.9 }),
    );
    const b = f ? mainBounds(f.geometry as Geometry) : new google.maps.LatLngBounds(target);
    b.extend(guess);
    // keep guess and answer clear of the panel
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    map.fitBounds(b, wide ? { top: 60, left: 40, right: 420, bottom: 40 } : { top: 60, left: 30, right: 30, bottom: (panel.current?.offsetHeight ?? 260) + 20 });
  };

  const next = () => {
    clearShapes();
    setGuess(null);
    if (i + 1 >= rounds.length) addXp(Math.round(results.reduce((n, r) => n + r.points, 0) / 1000));
    setI(i + 1);
    map?.setZoom(map.get('minZoom') ?? 2);
    map?.setCenter({ lat: 25, lng: 10 });
  };

  const restart = () => {
    if (!outline) return;
    clearShapes();
    setRounds(pickRounds(outline));
    setResults([]);
    setGuess(null);
    setI(0);
  };

  const total = results.reduce((n, r) => n + r.points, 0);
  const last = results[i];

  return (
    <div className="fixed inset-x-0 top-[61px] bottom-[calc(57px+env(safe-area-inset-bottom))] z-10 md:top-0 md:bottom-0 md:left-[232px]">
      <div ref={box} className="absolute inset-0 bg-zinc-100 dark:bg-zinc-900" />
      {error && <p className="absolute inset-x-4 top-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}

      <div className="absolute top-2.5 right-2.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-zinc-900 shadow-md lg:right-[392px] dark:bg-zinc-900 dark:text-zinc-100">
        {finished ? 'Fertig' : `Foto ${i + 1}/${ROUNDS}`} · {total} Punkte
      </div>

      <aside ref={panel} className="absolute inset-x-0 bottom-0 max-h-[58%] overflow-y-auto rounded-t-3xl bg-white p-4 shadow-[0_-4px_24px_rgba(0,0,0,0.15)] lg:inset-y-0 lg:right-0 lg:left-auto lg:max-h-none lg:w-[380px] lg:rounded-none lg:border-l lg:border-zinc-200 lg:shadow-none dark:bg-zinc-950 dark:lg:border-zinc-800">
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
                <p className="mt-1 truncate text-[11px] text-zinc-400">Foto: {meta.image!.credit} · Wikimedia Commons</p>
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
