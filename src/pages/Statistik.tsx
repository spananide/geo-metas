import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Flag } from '../components/Flag.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import {
  categories,
  countryById,
  cardMetas,
  metas,
} from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { learned, streak } from '../lib/store.ts';
import {
  exportProgress,
  importProgress,
  resetProgress,
  useProgress,
} from '../lib/useStore.ts';
import { CONTINENT_LABEL, type Continent, type Meta } from '../types.ts';

const CONTINENTS: Continent[] = ['europa', 'amerika', 'asien', 'ozeanien', 'afrika'];

export default function Statistik() {
  const progress = useProgress();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{
    kind: 'ok' | 'err';
    msg: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const metaById = useMemo(() => new Map(metas.map((m) => [m.id, m])), []);
  const allMetaIds = useMemo(() => cardMetas.map((m) => m.id), []);

  const currentStreak = streak(progress.days, today());
  const totalLearned = learned(progress, allMetaIds);

  const { totalRight, totalWrong } = useMemo(() => {
    let r = 0;
    let w = 0;
    for (const ans of Object.values(progress.answers)) {
      r += ans.r;
      w += ans.w;
    }
    return { totalRight: r, totalWrong: w };
  }, [progress.answers]);

  const totalAnswers = totalRight + totalWrong;
  const overallRate =
    totalAnswers > 0 ? `${Math.round((totalRight / totalAnswers) * 100)} %` : '–';

  const { boxCounts, seenCount, unseenCount } = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    let seen = 0;
    for (const m of metas) {
      const card = progress.cards[m.id];
      if (card) {
        seen += 1;
        counts[card.box - 1] += 1;
      }
    }
    return {
      boxCounts: counts,
      seenCount: seen,
      unseenCount: cardMetas.length - seen,
    };
  }, [progress.cards]);

  const { categoryStats, continentStats } = useMemo(() => {
    const catMap = new Map<string, { r: number; w: number }>();
    const contMap = new Map<Continent, { r: number; w: number }>();

    const addTo = <K,>(map: Map<K, { r: number; w: number }>, key: K, r: number, w: number) => {
      const prev = map.get(key) ?? { r: 0, w: 0 };
      map.set(key, { r: prev.r + r, w: prev.w + w });
    };

    for (const [key, val] of Object.entries(progress.answers)) {
      const m = metaById.get(key);
      if (m) {
        addTo(catMap, m.category, val.r, val.w);
        const c = countryById.get(m.country);
        if (c) addTo(contMap, c.continent, val.r, val.w);
      } else if (key.includes(':')) {
        const countryId = key.split(':')[1];
        const c = countryById.get(countryId);
        if (c) addTo(contMap, c.continent, val.r, val.w);
      }
    }

    const cats = categories
      .map((cat) => {
        const stat = catMap.get(cat.id);
        return stat && stat.r + stat.w > 0
          ? { id: cat.id, name: cat.name, r: stat.r, w: stat.w }
          : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const conts = CONTINENTS.map((cont) => {
      const stat = contMap.get(cont);
      return stat && stat.r + stat.w > 0
        ? { id: cont, name: CONTINENT_LABEL[cont], r: stat.r, w: stat.w }
        : null;
    }).filter((x): x is NonNullable<typeof x> => x !== null);

    return { categoryStats: cats, continentStats: conts };
  }, [progress.answers, metaById]);

  const hasAnyQuizAnswers = Object.keys(progress.answers).length > 0;

  const quizWeaknesses = useMemo(() => {
    const rows: { meta: Meta; r: number; w: number }[] = [];
    for (const [key, val] of Object.entries(progress.answers)) {
      if (val.w <= 0) continue;
      const m = metaById.get(key);
      if (!m) continue;
      rows.push({ meta: m, r: val.r, w: val.w });
    }
    rows.sort((a, b) => b.w - b.r - (a.w - a.r) || b.w - a.w);
    return rows.slice(0, 15);
  }, [progress.answers, metaById]);

  const lapseWeaknesses = useMemo(() => {
    if (hasAnyQuizAnswers) return [];
    const rows: { meta: Meta; lapses: number }[] = [];
    for (const m of metas) {
      const card = progress.cards[m.id];
      if (card && card.lapses > 0) {
        rows.push({ meta: m, lapses: card.lapses });
      }
    }
    rows.sort((a, b) => b.lapses - a.lapses);
    return rows.slice(0, 15);
  }, [hasAnyQuizAnswers, progress.cards]);

  const handleExport = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'metawissen-fortschritt.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      importProgress(text);
      setImportStatus({
        kind: 'ok',
        msg: 'Lernfortschritt erfolgreich importiert.',
      });
    } catch (err) {
      setImportStatus({
        kind: 'err',
        msg:
          err instanceof Error
            ? err.message
            : 'Import fehlgeschlagen.',
      });
    }
  };

  return (
    <div className="space-y-10">
      <PageHeader title="Statistik" />

      {/* Top line */}
      <section className="flex flex-wrap gap-x-8 gap-y-2 border-y border-zinc-200 py-4 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
        <div>
          Lernserie:{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {currentStreak} {currentStreak === 1 ? 'Tag' : 'Tage'}
          </span>
        </div>
        <div>
          Gelernt:{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {totalLearned} von {cardMetas.length}
          </span>{' '}
          Metas
        </div>
        <div>
          Quiz-Trefferquote:{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {overallRate}
          </span>
        </div>
      </section>

      {/* Karteikasten */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Karteikasten
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {unseenCount} nie gesehen
          </span>
        </div>

        <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {boxCounts.map((cnt, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-2.5 text-sm">
              <span className="w-16 shrink-0 font-medium text-zinc-900 dark:text-zinc-100">
                Fach {i + 1}
              </span>
              <ProgressBar
                value={cnt}
                max={seenCount}
                className="flex-1"
                label={`Fach ${i + 1}`}
              />
              <span className="w-12 shrink-0 text-right tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                {cnt}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Trefferquote nach Kategorie */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Trefferquote nach Kategorie
        </h2>
        {categoryStats.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Noch keine Quizantworten.
          </p>
        ) : (
          <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {categoryStats.map((row) => {
              const total = row.r + row.w;
              const pct = Math.round((row.r / total) * 100);
              return (
                <div
                  key={row.id}
                  className="flex items-center gap-4 px-4 py-2.5 text-sm"
                >
                  <span className="w-36 shrink-0 truncate font-medium text-zinc-900 dark:text-zinc-100">
                    {row.name}
                  </span>
                  <ProgressBar
                    value={row.r}
                    max={total}
                    className="flex-1"
                    label={row.name}
                  />
                  <span className="w-20 shrink-0 text-right tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                    {pct} % ({total})
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Trefferquote nach Kontinent */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Trefferquote nach Kontinent
        </h2>
        {continentStats.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Noch keine Quizantworten.
          </p>
        ) : (
          <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {continentStats.map((row) => {
              const total = row.r + row.w;
              const pct = Math.round((row.r / total) * 100);
              return (
                <div
                  key={row.id}
                  className="flex items-center gap-4 px-4 py-2.5 text-sm"
                >
                  <span className="w-36 shrink-0 truncate font-medium text-zinc-900 dark:text-zinc-100">
                    {row.name}
                  </span>
                  <ProgressBar
                    value={row.r}
                    max={total}
                    className="flex-1"
                    label={row.name}
                  />
                  <span className="w-20 shrink-0 text-right tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                    {pct} % ({total})
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Schwachstellen */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Schwachstellen
        </h2>
        {quizWeaknesses.length > 0 ? (
          <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {quizWeaknesses.map(({ meta, r, w }) => {
              const country = countryById.get(meta.country);
              return (
                <li key={meta.id}>
                  <Link
                    to={`/laender/${meta.country}#${meta.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                  >
                    <span className="min-w-0 font-medium text-zinc-900 dark:text-zinc-100">
                      {meta.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Flag id={meta.country} />
                        <span>{country?.name ?? meta.country}</span>
                      </span>
                      <span className="tabular-nums">
                        {r} ✓ / {w} ✗
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : lapseWeaknesses.length > 0 ? (
          <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {lapseWeaknesses.map(({ meta, lapses }) => {
              const country = countryById.get(meta.country);
              return (
                <li key={meta.id}>
                  <Link
                    to={`/laender/${meta.country}#${meta.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                  >
                    <span className="min-w-0 font-medium text-zinc-900 dark:text-zinc-100">
                      {meta.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Flag id={meta.country} />
                        <span>{country?.name ?? meta.country}</span>
                      </span>
                      <span className="tabular-nums">{lapses}× falsch</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Keine Schwachstellen erfasst.
          </p>
        )}
      </section>

      {/* Daten */}
      <section className="space-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Daten
        </h2>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
          >
            Exportieren
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
          >
            Importieren
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="rounded-lg border border-red-300 px-3.5 py-2 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:border-red-900/70 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Zurücksetzen
          </button>
        </div>

        {importStatus && (
          <p
            className={`text-xs ${
              importStatus.kind === 'ok'
                ? 'text-accent dark:text-teal-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {importStatus.msg}
          </p>
        )}
      </section>

      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fortschritt zurücksetzen"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 px-4 backdrop-blur-[1px]"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-sm space-y-4 rounded-lg border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Wirklich den gesamten Lernfortschritt löschen?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-300"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setImportStatus(null);
                }}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-red-700"
              >
                Löschen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
