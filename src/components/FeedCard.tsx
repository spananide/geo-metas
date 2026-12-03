import { Link } from "react-router";
import { categoryById, countryById } from "../data/index.ts";
import type { Meta } from "../types.ts";
import { Flag } from "./Flag.tsx";
import { Photo } from "./Photo.tsx";
import { Visual } from "./visuals/Visual.tsx";

const chip =
  "inline-flex items-center gap-1.5 rounded-full bg-zinc-200/80 px-3 py-1 text-xs font-medium text-zinc-700";

// One meta as a list row: photo left, text right (stacked on phones).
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
        <h2 className="text-[17px] leading-snug font-semibold text-zinc-900">
          {meta.title}
        </h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-700">
          {meta.text}
        </p>
        {meta.mnemonic && (
          <p className="mt-2 text-sm text-zinc-500">
            Merksatz: {meta.mnemonic}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {showCountry ? (
            <Link
              to={`/laender/${meta.country}#${meta.id}`}
              className={`${chip} hover:bg-zinc-300/80`}
            >
              <Flag id={meta.country} />
              {country?.name ?? meta.country}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onReveal}
              className="rounded-full border border-dashed border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-600 hover:border-[#0b84d8] hover:text-[#0b84d8]"
            >
              Land aufdecken
            </button>
          )}
          <span className={chip}>{categoryName}</span>
          {meta.region && showCountry && (
            <span className={chip}>{meta.region}</span>
          )}
          {meta.reliability === "unsicher" && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              unsicher
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
