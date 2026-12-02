import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { primaryBtn, secondaryBtn } from '../components/LessonRunner.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { QuestionCard } from '../components/QuestionCard.tsx';
import { cardMetas, countries, countryById, lessons, metaById } from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { lessonKnown, placementQuestions, placementResult, questionMetaId, type Placement } from '../lib/lessons.ts';
import type { Question } from '../lib/quiz.ts';
import { answer, setPlacement } from '../lib/useStore.ts';
import { CONTINENT_LABEL, DIFFICULTY_LABEL, type Continent } from '../types.ts';

export const SKIP_KEY = 'geo-metas-placement-skipped';

export function skipPlacement(): void {
  try {
    localStorage.setItem(SKIP_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export default function Einstufung() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [correct, setCorrect] = useState<boolean[]>([]);
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<Placement | null>(null);

  useEffect(() => {
    document.title = 'Einstufungstest · Metawissen';
  }, []);

  if (result) return <PlacementResultView p={result} onRepeat={() => (setResult(null), setQuestions(null))} />;

  if (!questions) {
    return (
      <div className="mx-auto max-w-[480px] space-y-6 py-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">Wie gut bist du?</h1>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            15 Fotos, du tippst das Land. Je 5 leichte, mittlere und schwere Fragen aus allen Kontinenten. Dauert etwa 3 Minuten.
          </p>
        </div>
        <div className="space-y-2.5">
          <button
            type="button"
            className={primaryBtn}
            onClick={() => {
              setQuestions(placementQuestions({ metas: cardMetas, countries }, Math.random));
              setCorrect([]);
              setIdx(0);
            }}
          >
            Test starten
          </button>
          <button
            type="button"
            className={secondaryBtn}
            onClick={() => {
              skipPlacement();
              navigate('/');
            }}
          >
            Überspringen
          </button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const onAnswer = (ok: boolean) => {
    answer(questionMetaId(q), ok);
    setCorrect((c) => [...c, ok]);
  };
  const onNext = () => {
    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
      return;
    }
    const p = placementResult(questions, correct, metaById, countryById, today());
    setPlacement(p);
    setResult(p);
  };

  return (
    <div className="mx-auto max-w-[640px] space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-medium tabular-nums">
            Frage {idx + 1} von {questions.length}
          </span>
          <Link to="/" className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100">
            Abbrechen
          </Link>
        </div>
        <ProgressBar value={idx} max={questions.length} label="Testfortschritt" />
      </div>
      <QuestionCard key={idx} question={q} onAnswer={onAnswer} onNext={onNext} />
    </div>
  );
}

function PlacementResultView({ p, onRepeat }: { p: Placement; onRepeat: () => void }) {
  const knownCount = useMemo(() => lessons.filter((l) => lessonKnown(l, p, metaById, countryById)).length, [p]);
  const rows = (Object.entries(p.byContinent) as [Continent, { r: number; w: number }][]).map(([c, s]) => ({
    c,
    ...s,
    ratio: s.r / (s.r + s.w),
  }));
  const sorted = [...rows].sort((a, b) => b.ratio - a.ratio);
  const spread = sorted.length > 1 && sorted[0].ratio !== sorted[sorted.length - 1].ratio;

  return (
    <div className="mx-auto max-w-[480px] space-y-8 py-6">
      <div className="space-y-1 text-center">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Deine Stufe</p>
        <p className="text-5xl font-bold tracking-tight text-accent dark:text-teal-400">{DIFFICULTY_LABEL[p.level]}</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {p.score} von {p.total} richtig
        </p>
      </div>

      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.c} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-zinc-900 dark:text-zinc-100">{CONTINENT_LABEL[r.c]}</span>
              <span className="text-zinc-500 tabular-nums dark:text-zinc-400">
                {r.r}/{r.r + r.w}
              </span>
            </div>
            <ProgressBar value={r.r} max={r.r + r.w} className="h-2" />
          </li>
        ))}
      </ul>

      {spread && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-teal-50 p-3 dark:bg-teal-950/40">
            <p className="text-xs text-teal-700 dark:text-teal-300">Stärke</p>
            <p className="font-semibold text-teal-900 dark:text-teal-100">{CONTINENT_LABEL[sorted[0].c]}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/40">
            <p className="text-xs text-amber-700 dark:text-amber-300">Schwäche</p>
            <p className="font-semibold text-amber-900 dark:text-amber-100">{CONTINENT_LABEL[sorted[sorted.length - 1].c]}</p>
          </div>
        </div>
      )}

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        {knownCount === 1 ? '1 Lektion kannst du schon.' : `${knownCount} Lektionen kannst du schon.`}
      </p>

      <div className="space-y-2.5">
        <Link to="/" className={primaryBtn}>
          Zu deinen Lektionen
        </Link>
        <button type="button" onClick={onRepeat} className={secondaryBtn}>
          Test wiederholen
        </button>
      </div>
    </div>
  );
}
