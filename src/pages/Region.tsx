import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { MetaMedia } from '../components/FeedCard.tsx';
import { Flag } from '../components/Flag.tsx';
import { cardMetaIds, categories, countryById, metasByCountry } from '../data/index.ts';
import rawRegions from '../data/regions.json';
import { UNITS } from '../lib/lessons.ts';
import type { Meta } from '../types.ts';
import NichtGefunden from './NichtGefunden.tsx';

type RegionText = { intro: string; quick: { c: string[]; t: string }[]; sources: string[] };
const regions = rawRegions as Record<string, RegionText>;

const RANK: Record<string, number> = { einsteiger: 0, fortgeschritten: 1, profi: 2, sicher: 0, meistens: 1, unsicher: 2 };
// the meta that best stands for a country in a category: whole country, reliable, easy, with a street photo
const score = (m: Meta) =>
  (m.region ? 10 : 0) + RANK[m.reliability] * 3 + RANK[m.difficulty] + (m.photos?.[0]?.source === 'mapillary' ? 0 : m.image ? 0.5 : 1);

const countryName = (id: string) => countryById.get(id)?.name ?? id;

function Plate({ id, className = '' }: { id: string; className?: string }) {
  return (
    <Link to={`/laender/${id}`} className={`plate hard-sm ${className}`}>
      <span className="eu">{id}</span>
      <span className="txt">{countryName(id)}</span>
    </Link>
  );
}

// one country in a comparison row
function CountryCard({ country, meta, more }: { country: string; meta: Meta; more: number }) {
  return (
    <article className="hard-sm flex w-[80vw] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-[12px] border-2 border-asphalt bg-white md:w-auto md:max-w-none">
      <div className="flex items-center gap-2 border-b-2 border-asphalt px-3 py-2">
        <Flag id={country} className="text-lg" />
        <span className="font-extrabold">{countryName(country)}</span>
      </div>
      {(meta.image || meta.visual) && (
        <div className="px-3 pt-3">
          <MetaMedia meta={meta} />
        </div>
      )}
      <div className="flex flex-1 flex-col px-3 pt-2 pb-3">
        <h3 className="text-[16px] leading-snug font-extrabold">{meta.title}</h3>
        <p className="mt-1 text-[14px] leading-relaxed text-zinc-700">{meta.text}</p>
        {more > 0 && (
          <Link to={`/laender/${country}#cat-${meta.category}`} className="mt-auto pt-2 text-sm font-bold text-sign hover:underline">
            {more} weitere{more === 1 ? 's' : ''} Meta{more === 1 ? '' : 's'} zu {countryName(country)}
          </Link>
        )}
      </div>
    </article>
  );
}

const rowClass =
  '-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] md:overflow-visible md:px-0';

export default function Region() {
  const { id = '' } = useParams();
  const unit = UNITS.find((u) => u.id === id);
  const text = regions[id];

  useEffect(() => {
    if (unit) document.title = `${unit.name} · Metawissen`;
  }, [unit]);

  // per category: the best meta of every country in the region; titles true in many countries ("Weiße Linien") can't tell countries apart
  // and are left out
  const sections = useMemo(() => {
    if (!unit) return { shared: [], unique: [] };
    const rows = categories.map((cat) => {
      const cards = unit.countries.flatMap((c) => {
        const list = (metasByCountry.get(c) ?? []).filter((m) => m.category === cat.id && cardMetaIds.has(m.id)).sort((a, b) => score(a) - score(b));
        return list.length ? [{ country: c, meta: list[0], more: list.length - 1 }] : [];
      });
      return { cat, cards };
    });
    return { shared: rows.filter((r) => r.cards.length >= 2), unique: rows.filter((r) => r.cards.length === 1).slice(0, 8) };
  }, [unit]);

  // confusion pairs inside the region, each pair once
  const confusions = useMemo(() => {
    if (!unit) return [];
    const inRegion = new Set(unit.countries);
    const seen = new Set<string>();
    const out: { from: string; to: string; title: string; hint: string }[] = [];
    for (const c of unit.countries) {
      for (const m of metasByCountry.get(c) ?? []) {
        for (const cf of m.confusions ?? []) {
          const key = [c, cf.country].sort().join('-') + m.category;
          if (!inRegion.has(cf.country) || seen.has(key)) continue;
          seen.add(key);
          out.push({ from: c, to: cf.country, title: m.title, hint: cf.hint });
        }
      }
    }
    return out.slice(0, 10);
  }, [unit]);

  if (!unit) return <NichtGefunden />;

  return (
    <div>
      <Link to="/" className="text-sm font-bold text-zinc-600 hover:text-asphalt">
        ← Alle Regionen
      </Link>

      <header className="sign hard mt-3 bg-sign px-6 py-7 text-white md:px-9 md:py-9">
        <h1 className="text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-[44px]">{unit.name}</h1>
        {text && <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-white/90">{text.intro}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          {unit.countries.map((c) => (
            <Plate key={c} id={c} className="text-sm" />
          ))}
        </div>
      </header>

      {text && (
        <section className="sign sign-dark hard mt-6 bg-signyellow px-6 py-6 md:px-9">
          <h2 className="text-[24px] font-extrabold">Schnellcheck</h2>
          <ul className="mt-3 space-y-3">
            {text.quick.map((q) => (
              <li key={q.t} className="flex gap-3 text-[16px] leading-snug">
                <span className="flex shrink-0 items-start gap-1 self-start pt-1">
                  {q.c.slice(0, 3).map((c) => (
                    <Flag key={c} id={c} className="text-base" />
                  ))}
                </span>
                <span className="font-semibold">{q.t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs font-semibold text-asphalt/70">
            Quellen:{' '}
            {text.sources.map((s, i) => (
              <span key={s}>
                {i > 0 && ', '}
                <a href={s} target="_blank" rel="noopener" className="underline underline-offset-2">
                  {new URL(s).hostname.replace(/^www\./, '')}
                </a>
              </span>
            ))}
          </p>
        </section>
      )}

      <div className="road my-12" aria-hidden="true" />

      {sections.shared.map(({ cat, cards }) => (
        <section key={cat.id} className="mb-12">
          <h2 className="text-[26px] font-extrabold tracking-tight">{cat.name}</h2>
          <p className="mb-4 text-[15px] text-zinc-600">{cat.description}</p>
          <div className={rowClass}>
            {cards.map((c) => (
              <CountryCard key={c.country} {...c} />
            ))}
          </div>
        </section>
      ))}

      {sections.unique.length > 0 && (
        <section className="mb-12">
          <h2 className="text-[26px] font-extrabold tracking-tight">Nur hier</h2>
          <p className="mb-4 text-[15px] text-zinc-600">Merkmale, die in dieser Region nur ein Land hat.</p>
          <div className={rowClass}>
            {sections.unique.map(({ cat, cards }) => (
              <CountryCard key={cat.id} {...cards[0]} />
            ))}
          </div>
        </section>
      )}

      {confusions.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-[26px] font-extrabold tracking-tight">Verwechslungsgefahr</h2>
          <ul className="space-y-3">
            {confusions.map((cf) => (
              <li key={cf.from + cf.to + cf.title} className="hard-sm rounded-[12px] border-2 border-asphalt bg-white px-4 py-3">
                <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
                  <Flag id={cf.from} /> {countryName(cf.from)} <span className="text-zinc-400">oder</span> <Flag id={cf.to} /> {countryName(cf.to)}
                </p>
                <p className="mt-1 text-[15px] text-zinc-700">
                  <span className="font-semibold">{cf.title}.</span> In {countryName(cf.to)}: {cf.hint}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link
        to={`/training?einheit=${unit.id}`}
        className="sign hard flex items-center justify-between gap-4 bg-sign px-6 py-5 text-white transition-colors duration-150 hover:bg-accent-800 md:px-9"
      >
        <span>
          <span className="block text-[24px] font-extrabold">Jetzt testen</span>
          <span className="block text-white/85">Fotos aus {unit.name}: erkennst du das Land?</span>
        </span>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 12h15M13 6l6 6-6 6" />
        </svg>
      </Link>
    </div>
  );
}
