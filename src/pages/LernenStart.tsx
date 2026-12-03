import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { categories, countries, metasByCategory, metasByCountry, trainPool } from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { DAILY_GOAL, UNITS } from '../lib/lessons.ts';
import { streak, todayXp } from '../lib/store.ts';
import { buildRound, unitPool, unitProgress } from '../lib/training.ts';
import { useProgress } from '../lib/useStore.ts';
import { Flag } from '../components/Flag.tsx';
import type { Meta } from '../types.ts';
import { SKIP_KEY, skipPlacement } from './Einstufung.tsx';

function readSkipped(): boolean {
  try {
    return localStorage.getItem(SKIP_KEY) === '1';
  } catch {
    return false;
  }
}

const streetPhoto = (m: Meta) => (m.photos?.[0]?.source === 'mapillary' ? m.photos[0] : undefined);

// arrows like on a direction sign: straight, half right, right
const ARROW = {
  up: 'M12 20V5M6 11l6-6 6 6',
  upRight: 'M7 17 17 7M9 7h8v8',
  right: 'M4 12h15M13 6l6 6-6 6',
  downRight: 'M7 7l10 10M17 9v8H9',
};

function SignRow({ to, arrow, label, info }: { to: string; arrow: keyof typeof ARROW; label: string; info: string }) {
  return (
    <Link to={to} className="group flex items-center gap-4 py-3 transition-colors duration-150 hover:bg-white/10 md:py-3.5">
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">
        <path d={ARROW[arrow]} />
      </svg>
      <span className="min-w-0 flex-1 text-xl font-extrabold md:text-2xl">{label}</span>
      <span className="shrink-0 text-right text-base font-bold text-white/85 tabular-nums md:text-lg">{info}</span>
    </Link>
  );
}

const h2Class = 'mb-5 text-[26px] font-extrabold tracking-tight text-asphalt';

export default function LernenStart() {
  const progress = useProgress();
  const [skipped, setSkipped] = useState(readSkipped);
  const day = today();

  useEffect(() => {
    document.title = 'Metawissen';
  }, []);

  const round = useMemo(() => buildRound({ pool: trainPool, cards: progress.cards, today: day }), [progress.cards, day]);
  const units = useMemo(() => unitProgress(trainPool, progress.cards, day), [progress.cards, day]);
  const due = round.filter((r) => !r.isNew && progress.cards[r.metaId].due <= day).length;
  const fresh = round.filter((r) => r.isNew).length;
  const learnedTotal = units.reduce((n, u) => n + u.learned, 0);
  // a sharp, typical photo for the hero; falls back to any street photo
  const heroMeta = useMemo(() => trainPool.find((m) => m.id === 'de-sonstiges-briefkasten' && streetPhoto(m)) ?? trainPool.find((m) => streetPhoto(m)), []);

  const xp = todayXp(progress, day);
  const days = streak(progress.days, day);
  const dailyScore = progress.daily[day];
  const placementOpen = !progress.placement && !skipped;
  // first region not fully learned yet
  const nextUnit = units.find((u) => u.learned < u.total) ?? units[0];

  // countries grouped by learning region
  const byRegion = useMemo(() => {
    const unitOf = new Map(UNITS.flatMap((u) => u.countries.map((c) => [c, u.name] as const)));
    const groups = new Map<string, { id: string; name: string; n: number }[]>(UNITS.map((u) => [u.name, []]));
    for (const c of countries) {
      const n = metasByCountry.get(c.id)?.length ?? 0;
      if (!n) continue;
      const g = unitOf.get(c.id) ?? 'Weitere';
      groups.set(g, [...(groups.get(g) ?? []), { id: c.id, name: c.name, n }]);
    }
    return [...groups.entries()].filter(([, list]) => list.length > 0);
  }, []);

  return (
    <div>
      <section className="grid items-stretch gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* the hero is a green direction sign; every row is a destination */}
        <div className="sign hard bg-sign px-6 pt-7 pb-4 text-white md:px-9 md:pt-9">
          <h1 className="max-w-[18ch] text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-[44px]">
            Erkenne jedes Land an Pollern, Schildern und Strichen.
          </h1>
          <div className="mt-7 divide-y-2 divide-white/50 border-t-[3px] border-white">
            <SignRow to={`/region/${nextUnit.id}`} arrow="up" label="Region anschauen" info={nextUnit.name} />
            <SignRow
              to="/training"
              arrow="upRight"
              label="Training"
              info={due > 0 ? `${due} wiederholen` : fresh > 0 ? `${fresh} neue Metas` : 'üben'}
            />
            <SignRow
              to={dailyScore === undefined ? '/tageslektion' : '/rangliste'}
              arrow="right"
              label="Tageslektion"
              info={dailyScore === undefined ? '10 Fotos' : `heute ${dailyScore}/10`}
            />
            <SignRow to="/kartenspiel" arrow="downRight" label="Kartenspiel" info="5 Fotos" />
          </div>
          {placementOpen && (
            <p className="mt-3 text-sm font-bold text-white/80">
              Schon Erfahrung?{' '}
              <Link to="/einstufung" className="text-white underline underline-offset-2">
                Einstufungstest
              </Link>{' '}
              ·{' '}
              <button
                type="button"
                onClick={() => {
                  skipPlacement();
                  setSkipped(true);
                }}
                className="hover:text-white"
              >
                ausblenden
              </button>
            </p>
          )}
        </div>

        <div className="flex flex-col gap-6">
          {heroMeta && (
            <Link to={`/laender/${heroMeta.country}#${heroMeta.id}`} className="hard block overflow-hidden rounded-[14px] border-2 border-asphalt bg-white">
              <img src={streetPhoto(heroMeta)!.src} alt={heroMeta.title} className="aspect-[16/10] w-full object-cover" />
              <p className="border-t-2 border-asphalt px-4 py-2.5 text-[15px] leading-snug font-bold">{heroMeta.title}</p>
            </Link>
          )}
          {/* stats on a yellow sign */}
          <div className="sign sign-dark hard grid grid-cols-3 bg-signyellow px-5 py-5 text-center text-asphalt">
            <div>
              <p className="text-3xl font-extrabold tabular-nums">{days}</p>
              <p className="text-xs font-bold">Tage Serie</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold tabular-nums">
                {xp}
                <span className="text-base">/{DAILY_GOAL}</span>
              </p>
              <p className="text-xs font-bold">XP heute</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold tabular-nums">{learnedTotal}</p>
              <p className="text-xs font-bold">von {trainPool.length} gelernt</p>
            </div>
          </div>
        </div>
      </section>

      <div className="road my-12" aria-hidden="true" />

      <section>
        <h2 className={h2Class}>Deine Regionen</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((u) => {
            const pool = unitPool(trainPool, u.id);
            const any = u.countries.flatMap((c) => metasByCountry.get(c) ?? []).find((m) => m.image)?.image;
            const img = (pool.map(streetPhoto).find(Boolean) ?? pool.find((m) => m.image)?.image ?? any)?.src;
            const pct = Math.round((u.learned / u.total) * 100);
            return (
              <Link
                key={u.id}
                to={`/region/${u.id}`}
                className="hard group block overflow-hidden rounded-[14px] border-2 border-asphalt bg-white transition-transform duration-150 hover:-translate-y-0.5"
              >
                {img ? <img src={img} alt="" loading="lazy" className="aspect-[16/8] w-full object-cover" /> : (
                  <div className="road flex aspect-[16/8] items-end gap-1.5 rounded-none p-3">
                    {u.countries.slice(0, 6).map((c) => (
                      <Flag key={c} id={c} className="text-xl" />
                    ))}
                  </div>
                )}
                {/* name plate like a yellow town sign */}
                <div className="border-t-2 border-asphalt bg-signyellow px-4 py-3">
                  <p className="text-[18px] leading-tight font-extrabold">{u.name}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-asphalt/15">
                      <div className="h-full bg-asphalt" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="shrink-0 text-xs font-bold tabular-nums">
                      {u.learned}/{u.total}
                      {u.due > 0 && ` · ${u.due} fällig`}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="road my-12" aria-hidden="true" />

      <section>
        <h2 className={h2Class}>Kategorien</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => {
            const n = metasByCategory.get(c.id)?.length ?? 0;
            if (!n) return null;
            return (
              <Link
                key={c.id}
                to={`/entdecken?c=${c.id}`}
                className="hard-sm flex flex-col justify-between gap-3 rounded-[10px] border-2 border-asphalt bg-white px-3.5 py-3 transition-colors duration-150 hover:bg-signyellow"
              >
                <span className="text-[15px] leading-tight font-bold">{c.name}</span>
                <span className="text-2xl font-extrabold tabular-nums">{n}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="road my-12" aria-hidden="true" />

      <section>
        <h2 className={h2Class}>Länder</h2>
        <div className="grid gap-x-8 gap-y-7 md:grid-cols-2 lg:grid-cols-3">
          {byRegion.map(([region, list]) => (
            <div key={region}>
              <h3 className="mb-2.5 text-[15px] font-extrabold text-sign">{region}</h3>
              <div className="flex flex-wrap gap-2">
                {list.map((c) => (
                  <Link key={c.id} to={`/laender/${c.id}`} className="plate hard-sm text-sm transition-transform duration-150 hover:-translate-y-0.5">
                    <span className="eu">{c.id}</span>
                    <span className="txt">
                      {c.name} <span className="font-semibold text-zinc-500">{c.n}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
