import * as maplibregl from 'maplibre-gl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { categoryById, countryById, metas } from '../data/index.ts';
import { EXTRA_POINTS, loadCountries, loadRegions, mainBounds, thumb, type Outline } from '../lib/geo.ts';
import { photoPin, useMap, worldZoom } from '../lib/maps.ts';
import { CONTINENT_LABEL, COVERAGE_LABEL, type Continent, type Coverage, type Meta } from '../types.ts';

type Theme = 'abdeckung' | 'fahrseite' | 'schrift' | 'kennzeichen' | 'masten' | 'poller' | 'google-car' | 'markierungen';
const THEMES: { id: Theme; label: string }[] = [
  { id: 'abdeckung', label: 'Abdeckung' },
  { id: 'fahrseite', label: 'Fahrseite' },
  { id: 'kennzeichen', label: 'Kennzeichen' },
  { id: 'masten', label: 'Masten' },
  { id: 'poller', label: 'Poller' },
  { id: 'google-car', label: 'Google-Auto' },
  { id: 'markierungen', label: 'Linien' },
  { id: 'schrift', label: 'Schrift' },
];
const PHOTO_THEMES = new Set<Theme>(['kennzeichen', 'masten', 'poller', 'google-car', 'markierungen']);
const SCRIPT_COLORS = ['#0d9488', '#f97316', '#6366f1', '#e11d48', '#ca8a04', '#0891b2', '#9333ea', '#16a34a', '#db2777', '#64748b'];
const COVERAGE_COLOR: Record<Coverage, string> = {
  offiziell: '#2563eb',
  teilweise: '#38bdf8',
  'nur-trekker': '#a855f7',
  unsicher: '#94a3b8',
};

// fixed frames: label points would stretch Europe to Siberia and Greenland
const CONTINENT_FRAME: Record<Continent, [[number, number], [number, number]]> = {
  europa: [[-12, 35], [40, 70]],
  amerika: [[-125, -55], [-35, 60]],
  asien: [[35, -10], [145, 55]],
  afrika: [[-18, -35], [51, 37]],
  ozeanien: [[112, -47], [180, 20]],
};

// keep the framed area clear of the bottom sheet (phone, iPad) or side panel (desktop)
const framePadding = (sheetOpen: boolean) =>
  window.matchMedia('(min-width: 1024px)').matches
    ? { top: 60, left: 20, right: 400, bottom: 20 }
    : { top: 60, left: 16, right: 16, bottom: sheetOpen ? Math.round((window.innerHeight - 118) * 0.62) + 12 : 130 };

interface View {
  continent?: Continent;
  country?: string;
  region?: string; // German region name
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// "Bayern", "Katalonien", "Lappland" … match the region outline by German or local name
const regionMatches = (metaRegion: string, de: string, name?: string) =>
  [de, name].some((n) => n && (norm(metaRegion).includes(norm(n)) || norm(n).includes(norm(metaRegion))));

const metasByCountry = new Map<string, Meta[]>();
for (const m of metas) metasByCountry.set(m.country, [...(metasByCountry.get(m.country) ?? []), m]);
const firstPhoto = (cc: string, cat: string) => metasByCountry.get(cc)?.find((m) => m.category === cat && m.image);
const EMPTY: Outline = { type: 'FeatureCollection', features: [] };

export default function Karte() {
  const box = useRef<HTMLDivElement | null>(null);
  const { map, dark } = useMap(box);
  const [outline, setOutline] = useState<Outline | null>(null);
  const [regions, setRegions] = useState<Outline | null>(null);
  const [view, setView] = useState<View>({});
  const [theme, setTheme] = useState<Theme | null>('abdeckung');
  const [sheetOpen, setSheetOpen] = useState(false);
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    document.title = 'Karte · Metawissen';
    loadCountries().then(setOutline);
  }, []);

  const featureById = useMemo(() => new Map(outline?.features.map((f) => [f.properties.id!, f]) ?? []), [outline]);
  const scripts = useMemo(() => [...new Set([...countryById.values()].map((c) => c.script))].sort(), []);
  const point = (cc: string): [number, number] | null => {
    const f = featureById.get(cc);
    return f ? [f.properties.lx, f.properties.ly] : (EXTRA_POINTS[cc] ?? null);
  };

  // sources and layers, under the place labels
  useEffect(() => {
    if (!map || !outline) return;
    const labels = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
    map.addSource('countries', { type: 'geojson', data: outline, promoteId: 'id' });
    map.addSource('regions', { type: 'geojson', data: EMPTY });
    map.addLayer({ id: 'c-fill', type: 'fill', source: 'countries', paint: { 'fill-color': ['coalesce', ['feature-state', 'color'], '#0d9488'], 'fill-opacity': ['coalesce', ['feature-state', 'op'], 0] } }, labels);
    map.addLayer({ id: 'r-fill', type: 'fill', source: 'regions', paint: { 'fill-color': ['case', ['==', ['get', 'sel'], 1], '#f97316', '#0d9488'], 'fill-opacity': ['case', ['==', ['get', 'sel'], 1], 0.5, ['==', ['get', 'hm'], 1], 0.3, 0.05] } }, labels);
    map.addLayer({ id: 'r-line', type: 'line', source: 'regions', paint: { 'line-color': '#ffffff', 'line-opacity': dark ? 0.5 : 0.9, 'line-width': 1.2 } }, labels);
    map.addLayer(
      {
        id: 'c-line',
        type: 'line',
        source: 'countries',
        paint: {
          'line-color': ['case', ['boolean', ['feature-state', 'sel'], false], '#f97316', dark ? '#52525b' : '#a1a1aa'],
          'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 3, 0.6],
        },
      },
      labels,
    );

    const subs = [
      map.on('click', 'c-fill', (e) => {
        const cc = e.features?.[0]?.properties?.id as string | undefined;
        const c = cc ? countryById.get(cc) : undefined;
        if (!c) return;
        const v = viewRef.current;
        if (v.country === cc) return; // region clicks handle the rest
        if (v.continent !== c.continent && !v.country) setView({ continent: c.continent });
        else {
          setView({ continent: c.continent, country: c.id });
          setSheetOpen(true);
        }
      }),
      map.on('click', 'r-fill', (e) => {
        const de = e.features?.[0]?.properties?.de as string | undefined;
        if (de) {
          setView((v) => ({ ...v, region: de }));
          setSheetOpen(true);
        }
      }),
      map.on('mouseenter', 'c-fill', () => (map.getCanvas().style.cursor = 'pointer')),
      map.on('mouseleave', 'c-fill', () => (map.getCanvas().style.cursor = '')),
    ];
    return () => subs.forEach((s) => s.unsubscribe());
  }, [map, outline, dark]);

  // colours per country: theme, continent focus, selection
  useEffect(() => {
    if (!map || !outline || !map.getSource('countries')) return;
    for (const f of outline.features) {
      const id = f.properties.id!;
      const c = countryById.get(id);
      let color = '#0d9488';
      let op = 0;
      if (c && theme === 'abdeckung') [color, op] = [COVERAGE_COLOR[c.coverage], 0.6];
      else if (c && theme === 'fahrseite') [color, op] = [c.drivingSide === 'links' ? '#f97316' : '#0d9488', 0.5];
      else if (c && theme === 'schrift') [color, op] = [SCRIPT_COLORS[scripts.indexOf(c.script) % SCRIPT_COLORS.length], 0.5];
      else if (c) op = 0.18;
      if (view.continent && c?.continent !== view.continent) op *= 0.25;
      if (view.country) op = id === view.country && !regions ? op : 0;
      map.setFeatureState({ source: 'countries', id }, { color, op, sel: id === view.country });
    }
  }, [map, outline, theme, view, scripts, regions]);

  // camera
  useEffect(() => {
    if (!map || !outline) return;
    const opts = { padding: framePadding(Boolean(view.country)), duration: 1400 };
    if (view.country) {
      const f = featureById.get(view.country);
      const p = point(view.country);
      if (f) map.fitBounds(mainBounds(f.geometry), { ...opts, maxZoom: 8 });
      else if (p) map.flyTo({ center: p, zoom: 9, duration: 1400 });
    } else if (view.continent) {
      map.fitBounds(CONTINENT_FRAME[view.continent], opts);
    } else {
      const padding = framePadding(false);
      map.flyTo({ center: [12, 30], zoom: worldZoom(map, padding), padding, duration: 1400 });
    }
    // point/featureById only change with the outline
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, outline, view.country, view.continent]);

  // regions of the selected country
  useEffect(() => {
    if (!view.country) return;
    let alive = true;
    loadRegions(view.country).then((r) => alive && setRegions(r));
    return () => {
      alive = false;
      setRegions(null);
    };
  }, [view.country]);

  const countryMetas = useMemo(() => (view.country ? (metasByCountry.get(view.country) ?? []) : []), [view.country]);
  const regionNames = useMemo(() => [...new Set(countryMetas.map((m) => m.region).filter(Boolean))] as string[], [countryMetas]);

  useEffect(() => {
    const src = map?.getSource('regions') as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    src.setData(
      regions
        ? {
            ...regions,
            features: regions.features.map((f) => ({
              ...f,
              properties: {
                ...f.properties,
                hm: regionNames.some((r) => regionMatches(r, f.properties.de, f.properties.name)) ? 1 : 0,
                sel: f.properties.de === view.region ? 1 : 0,
              },
            })),
          }
        : EMPTY,
    );
  }, [map, outline, regions, regionNames, view.region]);

  // photo pins for the chosen topic
  useEffect(() => {
    if (!map || !outline || !theme || !PHOTO_THEMES.has(theme)) return;
    const pins: maplibregl.Marker[] = [];
    for (const c of countryById.values()) {
      if (view.continent && c.continent !== view.continent) continue;
      const m = firstPhoto(c.id, theme);
      const p = point(c.id);
      if (!m || !p) continue;
      const el = photoPin(thumb(m.image!.src, 120), `${c.name}: ${m.title}`, () => {
        setView({ continent: c.continent, country: c.id });
        setSheetOpen(true);
      });
      pins.push(new maplibregl.Marker({ element: el }).setLngLat(p).addTo(map));
    }
    return () => pins.forEach((p) => p.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, outline, theme, view.continent]);

  const country = view.country ? countryById.get(view.country) : undefined;
  const shown = country
    ? countryMetas.filter(
        (m) =>
          (!view.region || (m.region && regionMatches(m.region, view.region))) &&
          (!theme || !PHOTO_THEMES.has(theme) || m.category === theme),
      )
    : [];

  const crumbs: { label: string; go: View }[] = [{ label: 'Welt', go: {} }];
  if (view.continent) crumbs.push({ label: CONTINENT_LABEL[view.continent], go: { continent: view.continent } });
  if (country) crumbs.push({ label: country.name, go: { continent: view.continent, country: country.id } });
  if (view.region) crumbs.push({ label: view.region, go: view });

  return (
    <div className="fixed inset-x-0 top-[61px] bottom-[calc(57px+env(safe-area-inset-bottom))] z-10 md:top-0 md:bottom-0 md:left-[232px]">
      <div className="absolute inset-0 bg-zinc-100 dark:bg-zinc-950">
        <div ref={box} className="h-full w-full" />
      </div>

      {/* topic chips */}
      <div className="absolute inset-x-0 top-0 z-10 flex gap-1.5 overflow-x-auto p-2.5 lg:right-[380px]">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={theme === t.id}
            onClick={() => setTheme((cur) => (cur === t.id ? null : t.id))}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold shadow-md transition-colors ${theme === t.id ? 'bg-accent text-white' : 'bg-white/95 text-zinc-800 backdrop-blur dark:bg-zinc-900/95 dark:text-zinc-100'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* sheet (phone, iPad) / side panel (desktop) */}
      <aside
        className={`absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-3xl bg-white shadow-[0_-4px_24px_rgba(0,0,0,0.25)] transition-[height] duration-200 lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:w-[380px] lg:rounded-none lg:border-l lg:border-zinc-200 lg:shadow-none dark:bg-zinc-950 dark:lg:border-zinc-800 ${
          sheetOpen ? 'h-[62%]' : 'h-[116px]'
        }`}
      >
        <button type="button" onClick={() => setSheetOpen((o) => !o)} className="mx-auto mt-2 mb-1 h-1.5 w-12 shrink-0 rounded-full bg-zinc-300 lg:hidden dark:bg-zinc-700" aria-label={sheetOpen ? 'Leiste einklappen' : 'Leiste ausklappen'} />
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-4">
          <nav className="flex flex-wrap items-center gap-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            {crumbs.map((c, i) => (
              <span key={c.label} className="flex items-center gap-1">
                {i > 0 && <span aria-hidden="true">›</span>}
                <button type="button" onClick={() => setView(c.go)} className={i === crumbs.length - 1 ? 'text-zinc-900 dark:text-zinc-100' : 'hover:text-accent'}>
                  {c.label}
                </button>
              </span>
            ))}
          </nav>

          {!country ? (
            <div className="mt-2 space-y-3">
              <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{view.continent ? 'Tippe auf ein Land' : 'Tippe auf einen Kontinent'}</p>
              <Legend theme={theme} scripts={scripts} />
            </div>
          ) : (
            <div className="mt-2 space-y-3">
              <div className="flex items-center gap-2.5">
                <Flag id={country.id} className="text-2xl" />
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{view.region ?? country.name}</h2>
              </div>
              {!view.region && (
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    ['Fahrseite', country.drivingSide],
                    ['Abdeckung', COVERAGE_LABEL[country.coverage]],
                    ['Vorwahl', country.phone],
                    ['Domain', country.tld],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-zinc-100 px-3 py-2 dark:bg-zinc-900">
                      <dt className="text-zinc-500 dark:text-zinc-400">{k}</dt>
                      <dd className="font-bold text-zinc-900 dark:text-zinc-100">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {regionNames.length > 0 && !view.region && <p className="text-xs text-zinc-500 dark:text-zinc-400">Grüne Regionen haben eigene Metas. Tippe darauf.</p>}
              {shown.length === 0 ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Dazu gibt es hier noch keine Metas.</p>
              ) : (
                <ul className="grid grid-cols-2 gap-2.5">
                  {shown.map((m) => (
                    <li key={m.id}>
                      <Link to={`/laender/${m.country}#${m.id}`} className="block overflow-hidden rounded-2xl border-2 border-zinc-200 hover:border-accent dark:border-zinc-800">
                        {m.image ? (
                          <img src={thumb(m.image.src)} alt="" loading="lazy" className="aspect-[4/3] w-full bg-zinc-100 object-cover dark:bg-zinc-900" />
                        ) : (
                          <div className="aspect-[4/3] w-full bg-zinc-100 dark:bg-zinc-900" />
                        )}
                        <span className="block px-2 py-1.5 text-xs leading-snug font-semibold text-zinc-800 line-clamp-2 dark:text-zinc-200">
                          <span className="block text-[10px] font-medium text-zinc-500 dark:text-zinc-400">{categoryById.get(m.category)?.name}</span>
                          {m.title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link to={`/laender/${country.id}`} className="block text-center text-sm font-semibold text-accent hover:underline dark:text-teal-400">
                Steckbrief {country.name}
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function Legend({ theme, scripts }: { theme: Theme | null; scripts: string[] }) {
  const rows: [string, string][] =
    theme === 'abdeckung'
      ? (Object.keys(COVERAGE_COLOR) as Coverage[]).map((k) => [COVERAGE_COLOR[k], COVERAGE_LABEL[k]])
      : theme === 'fahrseite'
        ? [['#0d9488', 'Rechtsverkehr'], ['#f97316', 'Linksverkehr']]
        : theme === 'schrift'
          ? scripts.map((s, i) => [SCRIPT_COLORS[i % SCRIPT_COLORS.length], s])
          : [];
  return (
    <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
      {theme === 'abdeckung' && <p>Street-View-Abdeckung je Land.</p>}
      {theme && PHOTO_THEMES.has(theme) && <p>Die Fotos auf der Karte zeigen das Merkmal je Land. Tippe auf ein Foto.</p>}
      {rows.length > 0 && (
        <ul className="grid grid-cols-2 gap-1.5">
          {rows.map(([c, l]) => (
            <li key={l} className="flex items-center gap-2 text-xs">
              <span className="h-3 w-3 shrink-0 rounded" style={{ background: c }} />
              {l}
            </li>
          ))}
        </ul>
      )}
      {!theme && <p>Oben ein Thema wählen: Abdeckung, Fahrseite, Kennzeichen, Masten und mehr.</p>}
    </div>
  );
}
