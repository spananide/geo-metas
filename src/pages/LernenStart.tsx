import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Flag } from "../components/Flag.tsx";
import {
  categories,
  countries,
  metasByCategory,
  metasByCountry,
  trainPool,
} from "../data/index.ts";
import { today } from "../lib/dates.ts";
import { DAILY_GOAL, UNITS } from "../lib/lessons.ts";
import { streak, todayXp } from "../lib/store.ts";
import { buildRound, unitPool, unitProgress } from "../lib/training.ts";
import { useProgress } from "../lib/useStore.ts";
import type { Meta } from "../types.ts";
import { SKIP_KEY, skipPlacement } from "./Einstufung.tsx";

function readSkipped(): boolean {
  try {
    return localStorage.getItem(SKIP_KEY) === "1";
  } catch {
    return false;
  }
}

// gentle zigzag line between sections, repeats to any width
function Wave() {
  return (
    <svg className="my-10 block h-3.5 w-full" aria-hidden="true">
      <defs>
        <pattern id="wave" width="28" height="14" patternUnits="userSpaceOnUse">
          <path
            d="M0 9 Q7 2 14 9 T28 9"
            fill="none"
            stroke="#e7e5e4"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      <rect width="100%" height="14" fill="url(#wave)" />
    </svg>
  );
}

const streetPhoto = (m: Meta) =>
  m.photos?.[0]?.source === "mapillary" ? m.photos[0] : undefined;

// three street photos of different categories for the hero
function heroPhotos(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of trainPool.slice(0, 120)) {
    const p = streetPhoto(m);
    if (!p || seen.has(m.category)) continue;
    seen.add(m.category);
    out.push(p.src);
    if (out.length === 3) break;
  }
  return out;
}

const linkClass = "text-[#0b6bcb] hover:underline";
const h2Class = "mb-5 text-[22px] font-bold text-zinc-900";

export default function LernenStart() {
  const progress = useProgress();
  const [skipped, setSkipped] = useState(readSkipped);
  const day = today();

  useEffect(() => {
    document.title = "Metawissen";
  }, []);

  const round = useMemo(
    () => buildRound({ pool: trainPool, cards: progress.cards, today: day }),
    [progress.cards, day],
  );
  const units = useMemo(
    () => unitProgress(trainPool, progress.cards, day),
    [progress.cards, day],
  );
  const due = round.filter(
    (r) => !r.isNew && progress.cards[r.metaId].due <= day,
  ).length;
  const learnedTotal = units.reduce((n, u) => n + u.learned, 0);
  const photos = useMemo(heroPhotos, []);

  const xp = todayXp(progress, day);
  const days = streak(progress.days, day);
  const dailyScore = progress.daily[day];

  // countries grouped by learning region (Europe alone would be one endless column)
  const byRegion = useMemo(() => {
    const unitOf = new Map(
      UNITS.flatMap((u) => u.countries.map((c) => [c, u.name] as const)),
    );
    const groups = new Map<string, { id: string; name: string; n: number }[]>(
      UNITS.map((u) => [u.name, []]),
    );
    for (const c of countries) {
      const n = metasByCountry.get(c.id)?.length ?? 0;
      if (!n) continue;
      const g = unitOf.get(c.id) ?? "Weitere";
      groups.set(g, [...(groups.get(g) ?? []), { id: c.id, name: c.name, n }]);
    }
    return [...groups.entries()].filter(([, list]) => list.length > 0);
  }, []);

  return (
    <div>
      <section className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="text-2xl leading-tight font-bold text-zinc-900 md:text-[28px]">
            Lerne die Hinweise, an denen du jedes Land erkennst.
          </h1>
          <ul className="mt-4 space-y-2 text-[15px] text-zinc-700">
            <li>📷 Echte Straßenfotos zu jedem Meta</li>
            <li>🎯 Training mit Wiederholung, bis es sitzt</li>
            <li>🗺️ Karte mit Abdeckung, Fahrseite und Schrift</li>
            <li>🏆 Tageslektion mit Rangliste</li>
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              to="/training"
              className="rounded-lg bg-[#0ea5e9] px-6 py-2.5 font-semibold text-white transition-colors duration-150 hover:bg-[#0b84d8]"
            >
              {due > 0 ? `${due} wiederholen` : "Training starten"}
            </Link>
            <Link
              to={dailyScore === undefined ? "/tageslektion" : "/rangliste"}
              className={`font-medium ${linkClass}`}
            >
              {dailyScore === undefined
                ? "Tageslektion"
                : `Tageslektion: ${dailyScore}/10`}
            </Link>
            <Link to="/kartenspiel" className={`font-medium ${linkClass}`}>
              Kartenspiel
            </Link>
            <Link to="/einstufung" className={`font-medium ${linkClass}`}>
              Einstufungstest
            </Link>
          </div>
          <p className="mt-4 text-sm text-zinc-500">
            <span className={days > 0 ? "text-orange-500" : ""}>
              🔥 {days} Tage Serie
            </span>{" "}
            · {xp}/{DAILY_GOAL} XP heute · {learnedTotal} von {trainPool.length}{" "}
            gelernt
          </p>
        </div>

        {photos.length === 3 && (
          <div
            className="relative hidden h-[300px] sm:block"
            aria-hidden="true"
          >
            <img
              src={photos[0]}
              alt=""
              className="absolute top-2 left-0 w-[68%] -rotate-2 rounded-xl border-4 border-white object-cover shadow-lg aspect-[4/3]"
            />
            <img
              src={photos[1]}
              alt=""
              className="absolute top-0 right-0 w-[42%] rotate-3 rounded-xl border-4 border-white object-cover shadow-lg aspect-[4/3]"
            />
            <img
              src={photos[2]}
              alt=""
              className="absolute right-4 bottom-0 w-[46%] -rotate-1 rounded-xl border-4 border-white object-cover shadow-lg aspect-[4/3]"
            />
          </div>
        )}
      </section>

      {!progress.placement && !skipped && (
        <div className="mt-8 rounded-xl bg-[#eff8ff] p-4">
          <p className="font-semibold text-zinc-900">Wie gut bist du schon?</p>
          <p className="mt-1 text-sm text-zinc-600">
            15 Fotos, 3 Minuten. Was du schon kannst, überspringt das Training.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Link
              to="/einstufung"
              className="rounded-lg bg-[#0ea5e9] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b84d8]"
            >
              Einstufungstest
            </Link>
            <button
              type="button"
              onClick={() => {
                skipPlacement();
                setSkipped(true);
              }}
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
            >
              Bei null anfangen
            </button>
          </div>
        </div>
      )}

      <Wave />

      <section>
        <h2 className={h2Class}>Deine Regionen</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((u) => {
            const pool = unitPool(trainPool, u.id);
            const any = u.countries
              .flatMap((c) => metasByCountry.get(c) ?? [])
              .find((m) => m.image)?.image;
            const img = (
              pool.map(streetPhoto).find(Boolean) ??
              pool.find((m) => m.image)?.image ??
              any
            )?.src;
            return (
              <Link
                key={u.id}
                to={`/training?einheit=${u.id}`}
                className="overflow-hidden rounded-lg border border-zinc-200 bg-white transition-shadow duration-150 hover:shadow-md"
              >
                {img ? (
                  <img
                    src={img}
                    alt=""
                    loading="lazy"
                    className="aspect-[16/7] w-full bg-zinc-100 object-cover"
                  />
                ) : (
                  <div className="aspect-[16/7] bg-zinc-100" />
                )}
                <div className="p-4">
                  <p className="text-[17px] font-semibold text-zinc-900">
                    {u.name}
                  </p>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-[#0ea5e9]"
                      style={{ width: `${(u.learned / u.total) * 100}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs text-zinc-500">
                    <span>
                      {u.learned} von {u.total} gelernt
                      {u.due > 0 && (
                        <span className="text-orange-600">
                          {" "}
                          · {u.due} fällig
                        </span>
                      )}
                    </span>
                    <span className="flex shrink-0 gap-1">
                      {u.countries.slice(0, 5).map((c) => (
                        <Flag key={c} id={c} />
                      ))}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <Wave />

      <section>
        <h2 className={h2Class}>Kategorien</h2>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-4">
          {categories.map((c) => {
            const n = metasByCategory.get(c.id)?.length ?? 0;
            if (!n) return null;
            return (
              <li key={c.id}>
                <Link
                  to={`/entdecken?c=${c.id}`}
                  className={`text-[15px] ${linkClass}`}
                >
                  {c.name}
                </Link>{" "}
                <span className="text-xs text-zinc-400">({n})</span>
              </li>
            );
          })}
        </ul>
      </section>

      <Wave />

      <section>
        <h2 className={h2Class}>Länder</h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {byRegion.map(([region, list]) => (
            <div key={region}>
              <h3 className="mb-2 text-[17px] leading-snug font-bold text-[#0b6bcb]">
                {region}{" "}
                <span className="text-xs font-normal text-zinc-400">
                  ({list.reduce((n, c) => n + c.n, 0)})
                </span>
              </h3>
              <ul className="space-y-1">
                {list.map((c) => (
                  <li key={c.id} className="leading-snug">
                    <span className="mr-1 text-[10px] text-zinc-400 uppercase">
                      {c.id}
                    </span>
                    <Link
                      to={`/laender/${c.id}`}
                      className={`text-[15px] ${linkClass}`}
                    >
                      {c.name}
                    </Link>{" "}
                    <span className="text-xs text-zinc-400">({c.n})</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
