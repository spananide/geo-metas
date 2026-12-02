import { Link } from 'react-router';
import { categoryById, countryById } from '../data/index.ts';
import type { Meta } from '../types.ts';
import { Flag } from './Flag.tsx';
import { Photo } from './Photo.tsx';
import { Visual } from './visuals/Visual.tsx';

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
  const isUncertain = meta.reliability === 'unsicher';
  const showCountry = !hideCountry || revealed;
  const confusions = meta.confusions?.slice(0, 2) ?? [];

  return (
    <article
      id={meta.id}
      className="scroll-mt-32 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
    >
      {meta.image ? (
        <div className="mb-4">
          <Photo image={meta.image} alt={meta.title} />
        </div>
      ) : (
        meta.visual && (
          <div className="mb-4 flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-zinc-50 p-6 dark:bg-zinc-900">
            <div className={meta.visual.type === 'bollard' ? 'w-[22%]' : 'w-[60%]'}>
              <Visual v={meta.visual} />
            </div>
          </div>
        )
      )}

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
        <span>{categoryName}</span>
        {meta.region && showCountry && (
          <>
            <span aria-hidden="true">·</span>
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {meta.region}
            </span>
          </>
        )}
        {isUncertain && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-amber-600 dark:text-amber-400">
              unsicher
            </span>
          </>
        )}
      </div>

      <h2 className="mt-1.5 text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
        {meta.title}
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        {meta.text}
      </p>

      {meta.mnemonic && (
        <p className="mt-2.5 text-sm text-accent dark:text-teal-400">
          <span className="font-medium">Merksatz: </span>
          {meta.mnemonic}
        </p>
      )}

      <footer className="mt-4 border-t border-zinc-100 pt-3.5 dark:border-zinc-900">
        {showCountry ? (
          <div>
            <Link
              to={`/laender/${meta.country}#${meta.id}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-800 transition-colors duration-150 hover:text-accent dark:text-zinc-200 dark:hover:text-teal-400"
            >
              <Flag id={meta.country} />
              <span>{country?.name ?? meta.country}</span>
            </Link>

            {confusions.length > 0 && (
              <ul className="mt-2.5 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                {confusions.map((cf) => {
                  const target = countryById.get(cf.country);
                  return (
                    <li
                      key={cf.country}
                      className="flex flex-wrap items-baseline gap-x-1.5"
                    >
                      <span>Ähnlich:</span>
                      <Link
                        to={`/laender/${cf.country}`}
                        className="inline-flex items-center gap-1.5 font-medium text-zinc-700 transition-colors duration-150 hover:text-accent dark:text-zinc-300 dark:hover:text-teal-400"
                      >
                        <Flag id={cf.country} />
                        <span>{target?.name ?? cf.country}</span>
                      </Link>
                      <span aria-hidden="true">–</span>
                      <span>{cf.hint}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={onReveal}
            className="w-full rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 transition-colors duration-150 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-teal-400 dark:hover:text-teal-400"
          >
            Land aufdecken
          </button>
        )}
      </footer>
    </article>
  );
}
