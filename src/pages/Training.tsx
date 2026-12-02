import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { primaryBtn, ResultView, Runner, secondaryBtn, type RunResult, type Step } from '../components/Runner.tsx';
import { countries, metaById, trainPool } from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { lessonXp, UNITS } from '../lib/lessons.ts';
import { buildRound, makeQuestion, unitPool } from '../lib/training.ts';
import { addXp, answer, gradeCard, useProgress } from '../lib/useStore.ts';

// A new meta is shown first and asked two steps later.
function buildSteps(unit: string | null, cards: Parameters<typeof buildRound>[0]['cards']): Step[] {
  const pool = unit ? unitPool(trainPool, unit) : trainPool;
  const round = buildRound({ pool, cards, today: today() });
  const ctx = { pool: trainPool, countries };
  const steps: Step[] = [];
  const later: { at: number; step: Step }[] = [];
  const flush = (all = false) => {
    for (const l of later.filter((x) => all || x.at <= steps.length)) {
      steps.push(l.step);
      later.splice(later.indexOf(l), 1);
    }
  };
  for (const item of round) {
    const q = makeQuestion(metaById.get(item.metaId)!, ctx, Math.random);
    if (!q) continue;
    if (item.isNew) {
      steps.push({ type: 'new', metaId: item.metaId });
      later.push({ at: steps.length + 2, step: { type: 'q', q } });
    } else {
      steps.push({ type: 'q', q });
    }
    flush();
  }
  flush(true);
  return steps;
}

export default function Training() {
  const navigate = useNavigate();
  const progress = useProgress();
  const [params] = useSearchParams();
  const unit = params.get('einheit');
  const [round, setRound] = useState(0);
  const [steps, setSteps] = useState(() => buildSteps(unit, progress.cards));
  const [result, setResult] = useState<RunResult | null>(null);
  const unitName = UNITS.find((u) => u.id === unit)?.name;

  useEffect(() => {
    document.title = 'Training · Metawissen';
  }, []);

  if (steps.length === 0) {
    return (
      <div className="mx-auto max-w-[480px] space-y-4 py-10 text-center">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Hier gibt es noch keine Metas mit Foto.</p>
        <Link to="/" className="text-sm font-medium text-accent hover:underline dark:text-teal-400">Zurück</Link>
      </div>
    );
  }

  if (result) {
    return (
      <ResultView xp={lessonXp(result.firstTryCorrect)} r={result}>
        <button
          type="button"
          className={primaryBtn}
          onClick={() => {
            setSteps(buildSteps(unit, progress.cards));
            setResult(null);
            setRound((r) => r + 1);
          }}
        >
          Noch eine Runde
        </button>
        <Link to="/" className={secondaryBtn}>Zur Startseite</Link>
      </ResultView>
    );
  }

  return (
    <div className="space-y-3">
      {unitName && <p className="mx-auto max-w-[560px] text-xs font-semibold text-zinc-500 dark:text-zinc-400">{unitName}</p>}
      <Runner
        key={round}
        steps={steps}
        onAnswer={(id, correct) => {
          gradeCard(id, correct);
          answer(id, correct);
        }}
        onFinish={(r) => {
          addXp(lessonXp(r.firstTryCorrect));
          setResult(r);
        }}
        onExit={() => navigate('/')}
      />
    </div>
  );
}
