import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { categoryById, countryById, metas } from '../data/index.ts';
import { EXTRA_POINTS, isDark, loadCountries, loadRegions, mainBounds, thumb, useGoogleMap, type Geometry, type Outline } from '../lib/gmaps.ts';
import { CONTINENT_LABEL, COVERAGE_LABEL, type Continent, type Meta } from '../types.ts';

type Theme = 'fahrseite' | 'schrift' | 'kennzeichen' | 'masten' | 'poller' | 'google-car' | 'markierungen';
const THEMES: { id: Theme; label: string }[] = [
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

interface View {
  continent?: Continent;
  country?: string;
  region?: string; // German region name
}

// fixed frames: label points would stretch Europe to Siberia and Greenland
const CONTINENT_FRAME: Record<Continent, [number, number, number, number]> = {
  europa: [35, -12, 70, 40], // south, west, north, east
  amerika: [-55, -125, 60, -35],
  asien: [-10, 35, 55, 145],
  afrika: [-35, -18, 37, 51],
  ozeanien: [-47, 112, 20, -150],
};

// keep the zoomed area clear of the bottom sheet (phone) or side panel (desktop)
const framePadding = (sheetOpen: boolean): google.maps.Padding =>
  window.matchMedia('(min-width: 1024px)').matches
    ? { top: 60, left: 20, right: 400, bottom: 20 }
    : { top: 60, left: 16, right: 16, bottom: sheetOpen ? Math.round((window.innerHeight - 118) * 0.62) + 12 : 130 };

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// "Bayern", "Katalonien", "Lappland" … match the region outline by German or local name
const regionMatches = (metaRegion: string, de: string, name?: string) =>
  [de, name].some((n) => n && (norm(metaRegion).includes(norm(n)) || norm(n).includes(norm(metaRegion))));

const metasByCountry = new Map<string, Meta[]>();
for (const m of metas) metasByCountry.set(m.country, [...(metasByCountry.get(m.country) ?? []), m]);
const firstPhoto = (cc: string, cat: string) => metasByCountry.get(cc)?.find((m) => m.category === cat && m.image);

export default function Karte() {
  const box = useRef<HTMLDivElement | null>(null);
  const { map, error } = useGoogleMap(box, {});
  const [outline, setOutline] = useState<Outline | null>(null);
  const [regions, setRegions] = useState<Outline | null>(null);
  const [view, setView] = useState<View>({});
  const [theme, setTheme] = useState<Theme | null>(null);
  const [coverage, setCoverage] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const countryLayer = useRef<google.maps.Data | null>(null);
  const regionLayer = useRef<google.maps.Data | null>(null);

  useEffect(() => {
    document.title = 'Karte · Metawissen';
    loadCountries().then(setOutline);
  }, []);

  const featureById = useMemo(() => new Map(outline?.features.map((f) => [f.properties.id!, f]) ?? []), [outline]);
  const point = (cc: string): google.maps.LatLngLiteral | null => {
    const f = featureById.get(cc);
    if (f) return { lat: f.properties.ly, lng: f.properties.lx };
    const p = EXTRA_POINTS[cc];
    return p ? { lat: p[1], lng: p[0] } : null;
  };
  const scripts = useMemo(() => [...new Set([...countryById.values()].map((c) => c.script))].sort(), []);

  // country outlines, clickable
  useEffect(() => {
    if (!map || !outline) return;
    const layer = new google.maps.Data({ map });
    layer.addGeoJson(outline);
    countryLayer.current = layer;
    return () => layer.setMap(null);
  }, [map, outline]);

  // clicks: world -> continent -> country
  useEffect(() => {
    const layer = countryLayer.current;
    if (!layer) return;
    const h = layer.addListener('click', (e: google.maps.Data.MouseEvent) => {
      const cc = e.feature.getProperty('id') as string;
      const c = countryById.get(cc);
      if (!c) return;
      if (view.continent !== c.continent && !view.country) setView({ continent: c.continent });
      else {
        setView({ continent: c.continent, country: cc });
        setSheetOpen(true);
      }
    });
    return () => h.remove();
  }, [map, outline, view]);

  // styling per view and theme
  useEffect(() => {
    const layer = countryLayer.current;
    if (!layer) return;
    const dark = isDark();
    layer.setStyle((f) => {
      const cc = f.getProperty('id') as string;
      const c = countryById.get(cc);
      const selected = cc === view.country;
      let fill = 'transparent';
      let opacity = 0;
      if (c && theme === 'fahrseite') {
        fill = c.drivingSide === 'links' ? '#f97316' : '#0d9488';
        opacity = 0.5;
      } else if (c && theme === 'schrift') {
        fill = SCRIPT_COLORS[scripts.indexOf(c.script) % SCRIPT_COLORS.length];
        opacity = 0.5;
      } else if (c && !view.country) {
        fill = '#0d9488';
        opacity = view.continent && c.continent !== view.continent ? 0.04 : 0.16;
      }
      return {
        fillColor: fill,
        fillOpacity: view.country && !selected && !theme ? 0 : opacity,
        strokeColor: selected ? '#f97316' : dark ? '#52525b' : '#a1a1aa',
        strokeWeight: selected ? 2.5 : 0.6,
        clickable: Boolean(c),
        zIndex: selected ? 2 : 1,
      };
    });
  }, [map, outline, view, theme, scripts]);

  // zoom to the current level
  useEffect(() => {
    if (!map || !outline) return;
    if (view.country) {
      const f = featureById.get(view.country);
      const p = point(view.country);
      if (f) map.fitBounds(mainBounds(f.geometry as Geometry), framePadding(true));
      else if (p) {
        map.panTo(p);
        map.setZoom(9);
      }
    } else if (view.continent) {
      const [s, w, n, e] = CONTINENT_FRAME[view.continent];
      map.fitBounds({ south: s, west: w, north: n, east: e }, framePadding(false));
    } else {
      map.setCenter({ lat: 25, lng: 10 });
      map.setZoom(map.get('minZoom') ?? 2);
    }
    // point/featureById only change with the outline
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, outline, view.country, view.continent]);

  // regions of the selected country
  useEffect(() => {
    setRegions(null);
    if (!view.country) return;
    let alive = true;
    loadRegions(view.country).then((r) => alive && setRegions(r));
    return () => {
      alive = false;
    };
  }, [view.country]);

  const countryMetas = useMemo(() => (view.country ? (metasByCountry.get(view.country) ?? []) : []), [view.country]);
  const regionNames = useMemo(() => [...new Set(countryMetas.map((m) => m.region).filter(Boolean))] as string[], [countryMetas]);

  useEffect(() => {
    if (!map || !regions) return;
    const layer = new google.maps.Data({ map });
    layer.addGeoJson(regions);
    layer.setStyle((f) => {
      const de = f.getProperty('de') as string;
      const name = f.getProperty('name') as string;
      const hasMetas = regionNames.some((r) => regionMatches(r, de, name));
      const selected = de === view.region;
      return {
        fillColor: selected ? '#f97316' : '#0d9488',
        fillOpacity: selected ? 0.45 : hasMetas ? 0.28 : 0.04,
        strokeColor: '#ffffff',
        strokeOpacity: isDark() ? 0.55 : 0.9,
        strokeWeight: 1.2,
        zIndex: 3,
      };
    });
    const h = layer.addListener('click', (e: google.maps.Data.MouseEvent) => {
      setView((v) => ({ ...v, region: e.feature.getProperty('de') as string }));
      setSheetOpen(true);
    });
    regionLayer.current = layer;
    return () => {
      h.remove();
      layer.setMap(null);
    };
  }, [map, regions, regionNames, view.region]);

  // exact Street View coverage from Google
  useEffect(() => {
    if (!map) return;
    const layer = new google.maps.StreetViewCoverageLayer();
    layer.setMap(coverage ? map : null);
    return () => layer.setMap(null);
  }, [map, coverage]);

  // photo markers for the chosen topic
  useEffect(() => {
    if (!map || !outline || !theme || !PHOTO_THEMES.has(theme)) return;
    const markers: google.maps.Marker[] = [];
    for (const c of countryById.values()) {
      if (view.continent && c.continent !== view.continent) continue;
      const m = firstPhoto(c.id, theme);
      const p = point(c.id);
      if (!m || !p) continue;
      const marker = new google.maps.Marker({
        map,
        position: p,
        title: `${c.name}: ${m.title}`,
        icon: { url: thumb(m.image!.src, 120), scaledSize: new google.maps.Size(64, 48) },
      });
      marker.addListener('click', () => {
        setView({ continent: c.continent, country: c.id });
        setSheetOpen(true);
      });
      markers.push(marker);
    }
    return () => markers.forEach((mk) => mk.setMap(null));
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
      <div ref={box} className="absolute inset-0 bg-zinc-100 dark:bg-zinc-900" />
      {error && <p className="absolute inset-x-4 top-16 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}

      {/* layer chips */}
      <div className="absolute inset-x-0 top-0 flex gap-1.5 overflow-x-auto p-2.5 lg:right-[380px]">
        <button
          type="button"
          aria-pressed={coverage}
          onClick={() => setCoverage((c) => !c)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold shadow-md ${coverage ? 'bg-sky-500 text-white' : 'bg-white text-zinc-800 dark:bg-zinc-900 dark:text-zinc-100'}`}
        >
          Abdeckung
        </button>
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={theme === t.id}
            onClick={() => setTheme((cur) => (cur === t.id ? null : t.id))}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold shadow-md ${theme === t.id ? 'bg-accent text-white' : 'bg-white text-zinc-800 dark:bg-zinc-900 dark:text-zinc-100'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* sheet (phone, iPad) / side panel (desktop) */}
      <aside
        className={`absolute inset-x-0 bottom-0 flex flex-col rounded-t-3xl bg-white shadow-[0_-4px_24px_rgba(0,0,0,0.15)] transition-[height] duration-200 lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:w-[380px] lg:rounded-none lg:shadow-none lg:border-l lg:border-zinc-200 dark:bg-zinc-950 dark:lg:border-zinc-800 ${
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
              <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {view.continent ? 'Tippe auf ein Land' : 'Tippe auf einen Kontinent'}
              </p>
              <Legend theme={theme} scripts={scripts} coverage={coverage} />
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
              {regionNames.length > 0 && !view.region && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Grüne Regionen haben eigene Metas. Tippe darauf.</p>
              )}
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

function Legend({ theme, scripts, coverage }: { theme: Theme | null; scripts: string[]; coverage: boolean }) {
  const rows: [string, string][] =
    theme === 'fahrseite'
      ? [['#0d9488', 'Rechtsverkehr'], ['#f97316', 'Linksverkehr']]
      : theme === 'schrift'
        ? scripts.map((s, i) => [SCRIPT_COLORS[i % SCRIPT_COLORS.length], s])
        : [];
  return (
    <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
      {coverage && <p><span className="mr-2 inline-block h-1 w-5 rounded bg-sky-500 align-middle" />Blau: Street-View-Abdeckung von Google</p>}
      {theme && PHOTO_THEMES.has(theme) && <p>Fotos auf der Karte zeigen das Merkmal je Land. Tippe auf ein Foto.</p>}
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
      {!theme && !coverage && <p>Oben Ebenen einschalten: Abdeckung, Fahrseite, Kennzeichen, Masten und mehr.</p>}
    </div>
  );
}
