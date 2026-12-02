import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { Visual } from '../components/visuals/Visual.tsx';
import {
  categories,
  countries,
  countryById,
  metasByCountry,
} from '../data/index.ts';
import type { Country } from '../types.ts';

const HEMISPHERE_LABEL: Record<'N' | 'S' | 'beide', string> = {
  N: 'Nord',
  S: 'Süd',
  beide: 'beide',
};

export default function Vergleich() {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedIds = useMemo(() => {
    const raw = searchParams.get('l') ?? '';
    const seen = new Set<string>();
    const list: string[] = [];
    for (const part of raw.split(',')) {
      const id = part.trim();
      if (id && countryById.has(id) && !seen.has(id)) {
        seen.add(id);
        list.push(id);
        if (list.length === 4) break;
      }
    }
    return list;
  }, [searchParams]);

  const selectedCountries = useMemo(
    () =>
      selectedIds
        .map((id) => countryById.get(id))
        .filter((c): c is Country => c !== undefined),
    [selectedIds],
  );

  const availableCountries = useMemo(() => {
    const selectedSet = new Set(selectedIds);
    return countries.filter(
      (c) => !selectedSet.has(c.id) && (metasByCountry.get(c.id)?.length ?? 0) > 0,
    );
  }, [selectedIds]);

  const setIds = (nextIds: string[]) => {
    const next = new URLSearchParams(searchParams);
    if (nextIds.length > 0) {
      next.set('l', nextIds.join(','));
    } else {
      next.delete('l');
    }
    setSearchParams(next, { replace: true });
  };

  const addCountry = (id: string) => {
    if (!id || selectedIds.includes(id) || selectedIds.length >= 4) return;
    setIds([...selectedIds, id]);
  };

  const removeCountry = (id: string) => {
    setIds(selectedIds.filter((item) => item !== id));
  };

  const relevantCategories = useMemo(() => {
    if (selectedCountries.length < 2) return [];
    return categories.filter((cat) =>
      selectedCountries.some((c) =>
        (metasByCountry.get(c.id) ?? []).some((m) => m.category === cat.id),
      ),
    );
  }, [selectedCountries]);

  const basicRows: { label: string; render: (c: Country) => string }[] = [
    { label: 'Vorwahl', render: (c) => c.phone || '–' },
    { label: 'Domain', render: (c) => c.tld || '–' },
    { label: 'Fahrseite', render: (c) => c.drivingSide },
    { label: 'Halbkugel', render: (c) => HEMISPHERE_LABEL[c.hemisphere] },
    { label: 'Schrift', render: (c) => c.script || '–' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vergleich"
        subtitle="Zwei bis vier Länder direkt nebeneinander vergleichen."
      />

      {/* Country picker */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Land hinzufügen"
          value=""
          disabled={selectedIds.length >= 4}
          onChange={(e) => addCountry(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 transition-colors duration-150 focus:border-accent focus:outline-none disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="">Land hinzufügen …</option>
          {availableCountries.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {selectedCountries.map((c) => (
          <span
            key={c.id}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <Flag id={c.id} />
            <span>{c.name}</span>
            <button
              type="button"
              onClick={() => removeCountry(c.id)}
              aria-label={`${c.name} entfernen`}
              className="text-zinc-400 transition-colors duration-150 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              ×
            </button>
          </span>
        ))}
      </div>

      {selectedCountries.length < 2 ? (
        <p className="rounded-lg border border-zinc-200 px-4 py-6 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          Wähle mindestens zwei Länder.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="sticky left-0 z-10 w-36 min-w-[130px] border-r border-zinc-200 bg-white px-4 py-3 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  Merkmal
                </th>
                {selectedCountries.map((c) => (
                  <th
                    key={c.id}
                    className="min-w-[180px] px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    <Link
                      to={`/laender/${c.id}`}
                      className="inline-flex items-center gap-2 transition-colors duration-150 hover:text-accent dark:hover:text-teal-400"
                    >
                      <Flag id={c.id} />
                      <span>{c.name}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {basicRows.map((row) => (
                <tr key={row.label}>
                  <th className="sticky left-0 z-10 border-r border-zinc-200 bg-white px-4 py-2.5 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                    {row.label}
                  </th>
                  {selectedCountries.map((c) => (
                    <td
                      key={c.id}
                      className="px-4 py-2.5 text-zinc-800 dark:text-zinc-200"
                    >
                      {row.render(c)}
                    </td>
                  ))}
                </tr>
              ))}

              {relevantCategories.map((cat) => (
                <tr key={cat.id} className="align-top">
                  <th className="sticky left-0 z-10 border-r border-zinc-200 bg-white px-4 py-3 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                    {cat.name}
                  </th>
                  {selectedCountries.map((c) => {
                    const items = (metasByCountry.get(c.id) ?? []).filter(
                      (m) => m.category === cat.id,
                    );
                    if (items.length === 0) {
                      return (
                        <td
                          key={c.id}
                          className="px-4 py-3 text-zinc-400 dark:text-zinc-600"
                        >
                          –
                        </td>
                      );
                    }
                    return (
                      <td key={c.id} className="space-y-3 px-4 py-3">
                        {items.map((m) => (
                          <div key={m.id} className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                                {m.title}
                              </span>
                              {m.reliability === 'unsicher' && (
                                <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                                  unsicher
                                </span>
                              )}
                            </div>
                            {m.visual && (
                              <div
                                className={
                                  m.visual.type === 'bollard'
                                    ? 'w-10'
                                    : 'max-w-[120px]'
                                }
                              >
                                <Visual v={m.visual} />
                              </div>
                            )}
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
