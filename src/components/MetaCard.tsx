import { Link } from 'react-router';
import { categoryById, countryById } from '../data/index.ts';
import { DIFFICULTY_LABEL, RELIABILITY_LABEL, type Meta } from '../types.ts';
import { Flag } from './Flag.tsx';
import { Photo } from './Photo.tsx';
import { Visual } from './visuals/Visual.tsx';

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function MetaCard({
  meta,
  showCountry = false,
}: {
  meta: Meta;
  showCountry?: boolean;
}) {
  const categoryName = categoryById.get(meta.category)?.name ?? meta.category;
  const country = showCountry ? countryById.get(meta.country) : undefined;
  const isUncertain = meta.reliability === 'unsicher';
  const hasPhoto = Boolean(meta.image);
  const hasVisual = Boolean(meta.visual);
  const hasSideMedia = hasPhoto || hasVisual;

  return (
    <article
      id={meta.id}
      className="scroll-mt-20 rounded-lg border border-zinc-200 bg-white p-5 transition-colors duration-150 dark:border-zinc-800 dark:bg-zinc-950"
    >
      {showCountry && (
        <div className="mb-2">
          <Link
            to={`/laender/${meta.country}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:text-accent dark:text-zinc-300 dark:hover:text-teal-400"
          >
            <Flag id={meta.country} />
            <span>{country?.name ?? meta.country}</span>
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
        <span>{categoryName}</span>
        <span aria-hidden="true">·</span>
        <span>{DIFFICULTY_LABEL[meta.difficulty]}</span>
        <span aria-hidden="true">·</span>
        <span
          className={
            isUncertain ? 'font-medium text-amber-600 dark:text-amber-400' : undefined
          }
        >
          {isUncertain ? 'unsicher' : RELIABILITY_LABEL[meta.reliability]}
        </span>
        {meta.region && (
          <>
            <span aria-hidden="true">·</span>
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {meta.region}
            </span>
          </>
        )}
      </div>

      <h3 className="mt-1.5 text-base font-medium text-zinc-900 dark:text-zinc-100">
        {meta.title}
      </h3>

      <div
        className={`mt-3 flex flex-col gap-4${hasSideMedia ? ' md:flex-row md:items-start' : ''}`}
      >
        {meta.image ? (
          <div className="w-full shrink-0 md:max-w-[360px]">
            <Photo image={meta.image} alt={meta.title} />
          </div>
        ) : (
          meta.visual && (
            <div
              className={
                meta.visual.type === 'bollard'
                  ? 'w-16 shrink-0'
                  : 'w-full max-w-[220px] shrink-0'
              }
            >
              <Visual v={meta.visual} />
            </div>
          )
        )}
        <details className="min-w-0 flex-1">
          <summary className="cursor-pointer text-sm font-medium text-accent select-none hover:underline dark:text-teal-400">Mehr</summary>
          <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {meta.text}
          </p>
          {meta.image && meta.visual && (
            <div
              className={
                meta.visual.type === 'bollard'
                  ? 'mt-3 w-12'
                  : 'mt-3 w-full max-w-[140px]'
              }
            >
              <Visual v={meta.visual} />
            </div>
          )}
      {meta.mnemonic && (
        <p className="mt-3 rounded-r border-l-2 border-accent bg-accent-50/70 px-3 py-2 text-sm text-zinc-800 dark:bg-accent-800/20 dark:text-zinc-200">
          <span className="font-medium text-accent dark:text-teal-400">Merksatz: </span>
          {meta.mnemonic}
        </p>
      )}

      {meta.confusions && meta.confusions.length > 0 && (
        <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Verwechslung:
          </p>
          <ul className="mt-1.5 space-y-1.5">
            {meta.confusions.map((cf) => {
              const target = countryById.get(cf.country);
              return (
                <li
                  key={cf.country}
                  className="flex flex-wrap items-baseline gap-x-2 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  <Link
                    to={`/laender/${cf.country}`}
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-900 transition-colors duration-150 hover:text-accent dark:text-zinc-100 dark:hover:text-teal-400"
                  >
                    <Flag id={cf.country} />
                    <span>{target?.name ?? cf.country}</span>
                  </Link>
                  <span className="text-zinc-600 dark:text-zinc-400">{cf.hint}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {meta.source && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
          <a
            href={meta.source}
            target="_blank"
            rel="noopener"
            className="underline-offset-2 transition-colors duration-150 hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
          >
            Quelle: {getHostname(meta.source)}
          </a>
        </p>
      )}
        </details>
      </div>
    </article>
  );
}
