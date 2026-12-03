import { Link } from 'react-router';
import { categoryById, countryById } from '../data/index.ts';
import type { Meta } from '../types.ts';
import { Photo } from './Photo.tsx';
import { Visual } from './visuals/Visual.tsx';

export const tag = 'rounded-md bg-concrete px-2.5 py-1 text-xs font-bold text-asphalt';

// photo (or drawing) of a meta for the left column of a meta card
export function MetaMedia({ meta }: { meta: Meta }) {
  if (meta.image) return <Photo image={meta.image} alt={meta.title} />;
  if (!meta.visual) return null;
  return (
    <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-concrete p-6">
      <div className={meta.visual.type === 'bollard' ? 'w-[22%]' : 'w-[60%]'}>
        <Visual v={meta.visual} />
      </div>
    </div>
  );
}

export const cardClass = (meta: Meta) =>
  `hard grid scroll-mt-24 gap-4 rounded-[14px] border-2 border-asphalt bg-white p-4 md:gap-6 md:p-5 ${
    meta.image || meta.visual ? 'md:grid-cols-[minmax(0,400px)_1fr]' : ''
  }`;

// One meta in the Entdecken feed: photo left, text right (stacked on phones).
export function FeedCard({
  meta,
  hideCountry,
  revealed,
  onReveal,
}: {
  meta: Meta;
  hideCountry: boolean;
  revealed: boolean;
  onReveal: () => void;
}) {
  const categoryName = categoryById.get(meta.category)?.name ?? meta.category;
  const country = countryById.get(meta.country);
  const showCountry = !hideCountry || revealed;

  return (
    <article id={meta.id} className={cardClass(meta)}>
      {(meta.image || meta.visual) && (
        <div className="min-w-0">
          <MetaMedia meta={meta} />
        </div>
      )}
      <div className="min-w-0">
        <h2 className="text-[19px] leading-snug font-extrabold text-asphalt">{meta.title}</h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-700">{meta.text}</p>
        {meta.mnemonic && <p className="mt-2 text-sm text-zinc-500">Merksatz: {meta.mnemonic}</p>}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {showCountry ? (
            <Link to={`/laender/${meta.country}#${meta.id}`} className="plate hard-sm text-xs">
              <span className="eu">{meta.country}</span>
              <span className="txt">{country?.name ?? meta.country}</span>
            </Link>
          ) : (
            <button type="button" onClick={onReveal} className="rounded-md border-2 border-dashed border-asphalt px-3 py-1 text-xs font-bold text-asphalt hover:bg-signyellow">
              Land aufdecken
            </button>
          )}
          <span className={tag}>{categoryName}</span>
          {meta.region && showCountry && <span className={tag}>{meta.region}</span>}
          {meta.reliability === 'unsicher' && <span className="rounded-md bg-signyellow px-2.5 py-1 text-xs font-bold text-asphalt">unsicher</span>}
        </div>
      </div>
    </article>
  );
}
