import { Link } from "react-router";
import { categoryById, countryById } from "../data/index.ts";
import { DIFFICULTY_LABEL, type Meta } from "../types.ts";
import { Flag } from "./Flag.tsx";
import { Photo } from "./Photo.tsx";
import { Visual } from "./visuals/Visual.tsx";

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const chip =
  "inline-flex items-center gap-1.5 rounded-full bg-zinc-200/80 px-3 py-1 text-xs font-medium text-zinc-700";

// One meta as a list row: photo left, text right (stacked on phones).
export function MetaCard({
  meta,
  showCountry = false,
}: {
  meta: Meta;
  showCountry?: boolean;
}) {
  const categoryName = categoryById.get(meta.category)?.name ?? meta.category;
  const country = showCountry ? countryById.get(meta.country) : undefined;

  return (
    <article
      id={meta.id}
      className={`grid scroll-mt-24 gap-4 border-b border-zinc-100 py-6 last:border-0 md:gap-8 ${meta.image || meta.visual ? "md:grid-cols-[minmax(0,420px)_1fr]" : ""}`}
    >
      {(meta.image || meta.visual) && (
        <div className="min-w-0">
          {meta.image ? (
            <Photo image={meta.image} alt={meta.title} />
          ) : (
            meta.visual && (
              <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-zinc-100 p-6">
                <div
                  className={
                    meta.visual.type === "bollard" ? "w-[22%]" : "w-[60%]"
                  }
                >
                  <Visual v={meta.visual} />
                </div>
              </div>
            )
          )}
        </div>
      )}

      <div className="min-w-0">
        <h3 className="text-[17px] leading-snug font-semibold text-zinc-900">
          {meta.title}
        </h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-700">
          {meta.text}
        </p>
        {meta.mnemonic && (
          <p className="mt-2 text-sm text-zinc-500">
            Merksatz: {meta.mnemonic}
          </p>
        )}

        {meta.confusions && meta.confusions.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-zinc-600">
            {meta.confusions.map((cf) => (
              <li key={cf.country}>
                Nicht verwechseln:{" "}
                <Link
                  to={`/laender/${cf.country}`}
                  className="inline-flex items-center gap-1 font-medium text-[#0b6bcb] hover:underline"
                >
                  <Flag id={cf.country} />
                  {countryById.get(cf.country)?.name ?? cf.country}
                </Link>{" "}
                – {cf.hint}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {showCountry && (
            <Link
              to={`/laender/${meta.country}`}
              className={`${chip} hover:bg-zinc-300/80`}
            >
              <Flag id={meta.country} />
              {country?.name ?? meta.country}
            </Link>
          )}
          <span className={chip}>{categoryName}</span>
          {meta.region && <span className={chip}>{meta.region}</span>}
          <span className={chip}>{DIFFICULTY_LABEL[meta.difficulty]}</span>
          {meta.reliability === "unsicher" && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              unsicher
            </span>
          )}
          {meta.source && (
            <a
              href={meta.source}
              target="_blank"
              rel="noopener"
              className="text-xs text-zinc-400 hover:text-zinc-700 hover:underline"
            >
              Quelle: {getHostname(meta.source)}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
