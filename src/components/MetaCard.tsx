import { Link } from 'react-router';
import { categoryById, countryById } from '../data/index.ts';
import { DIFFICULTY_LABEL, type Meta } from '../types.ts';
import { cardClass, MetaMedia, tag } from './FeedCard.tsx';
import { Flag } from './Flag.tsx';

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

// One meta on a country page: photo left, text right (stacked on phones).
export function MetaCard({ meta, showCountry = false }: { meta: Meta; showCountry?: boolean }) {
  const categoryName = categoryById.get(meta.category)?.name ?? meta.category;
  const country = showCountry ? countryById.get(meta.country) : undefined;

  return (
    <article id={meta.id} className={cardClass(meta)}>
      {(meta.image || meta.visual) && (
        <div className="min-w-0">
          <MetaMedia meta={meta} />
        </div>
      )}
      <div className="min-w-0">
        <h3 className="text-[19px] leading-snug font-extrabold text-asphalt">{meta.title}</h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-700">{meta.text}</p>
        {meta.mnemonic && <p className="mt-2 text-sm text-zinc-500">Merksatz: {meta.mnemonic}</p>}

        {meta.confusions && meta.confusions.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-zinc-600">
            {meta.confusions.map((cf) => (
              <li key={cf.country}>
                Nicht verwechseln:{' '}
                <Link to={`/laender/${cf.country}`} className="inline-flex items-center gap-1 font-bold text-sign hover:underline">
                  <Flag id={cf.country} />
                  {countryById.get(cf.country)?.name ?? cf.country}
                </Link>{' '}
                – {cf.hint}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {showCountry && (
            <Link to={`/laender/${meta.country}`} className="plate hard-sm text-xs">
              <span className="eu">{meta.country}</span>
              <span className="txt">{country?.name ?? meta.country}</span>
            </Link>
          )}
          <span className={tag}>{categoryName}</span>
          {meta.region && <span className={tag}>{meta.region}</span>}
          <span className={tag}>{DIFFICULTY_LABEL[meta.difficulty]}</span>
          {meta.reliability === 'unsicher' && <span className="rounded-md bg-signyellow px-2.5 py-1 text-xs font-bold text-asphalt">unsicher</span>}
          {meta.source && (
            <a href={meta.source} target="_blank" rel="noopener" className="text-xs text-zinc-400 hover:text-zinc-700 hover:underline">
              Quelle: {getHostname(meta.source)}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
