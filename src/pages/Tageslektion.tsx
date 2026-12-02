import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { LessonRunner, primaryBtn, ResultView, secondaryBtn, type LessonResult } from '../components/LessonRunner.tsx';
import { cardMetas, countries } from '../data/index.ts';
import { today } from '../lib/dates.ts';
import { dailyQuestions, lessonXp } from '../lib/lessons.ts';
import { getName, saveName, submitDaily, validName } from '../lib/rangliste.ts';
import { recordDaily, useProgress } from '../lib/useStore.ts';

type Submit = { state: 'idle' | 'sending' | 'done' } | { state: 'error'; msg: string };

export default function Tageslektion() {
  const navigate = useNavigate();
  const progress = useProgress();
  const [day] = useState(today);
  const [questions] = useState(() => dailyQuestions(day, { metas: cardMetas, countries }));
  const [playedBefore] = useState(() => progress.daily[day] !== undefined);
  const [result, setResult] = useState<LessonResult | null>(null);
  const [name, setName] = useState(getName);
  const [submit, setSubmit] = useState<Submit>({ state: 'idle' });

  useEffect(() => {
    document.title = 'Tageslektion · Metawissen';
  }, []);

  const send = async (n: string, r: LessonResult) => {
    setSubmit({ state: 'sending' });
    try {
      await submitDaily({ name: n, day, score: r.firstTryCorrect, ms: r.ms });
      setSubmit({ state: 'done' });
    } catch (e) {
      setSubmit({ state: 'error', msg: (e as Error).message });
    }
  };

  if (playedBefore) {
    return (
      <div className="mx-auto max-w-[480px] space-y-6 py-10 text-center">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Tageslektion</p>
        <p className="text-3xl font-semibold text-zinc-900 dark:text-zinc-100">
          Heute schon gespielt: {progress.daily[day]} von {questions.length}
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Morgen gibt es neue Fragen.</p>
        <div className="space-y-2.5">
          <Link to="/rangliste" className={primaryBtn}>Zur Rangliste</Link>
          <Link to="/" className={secondaryBtn}>Zur Übersicht</Link>
        </div>
      </div>
    );
  }

  if (result) {
    const onSubmitName = (e: FormEvent) => {
      e.preventDefault();
      const n = validName(name);
      if (!n) {
        setSubmit({ state: 'error', msg: '2–16 Zeichen: Buchstaben, Ziffern, Leerzeichen, _ . -' });
        return;
      }
      saveName(n);
      void send(n, result);
    };
    return (
      <ResultView xp={lessonXp(result.firstTryCorrect)} firstTryCorrect={result.firstTryCorrect} total={result.total}>
        <div className="rounded-xl border border-zinc-200 p-4 text-left dark:border-zinc-800">
          {submit.state === 'done' ? (
            <p className="text-sm font-medium text-accent dark:text-teal-400">Eingetragen als {name}.</p>
          ) : (
            <form onSubmit={onSubmitName} className="space-y-2.5">
              <label htmlFor="rl-name" className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Name für die Rangliste
              </label>
              <div className="flex gap-2">
                <input
                  id="rl-name"
                  value={name}
                  maxLength={16}
                  onChange={(e) => setName(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
                <button
                  type="submit"
                  disabled={submit.state === 'sending'}
                  className="shrink-0 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-800 disabled:opacity-60"
                >
                  Eintragen
                </button>
              </div>
              {submit.state === 'error' && <p className="text-xs text-red-600 dark:text-red-400">{submit.msg}</p>}
            </form>
          )}
        </div>
        <Link to="/rangliste" className={primaryBtn}>Zur Rangliste</Link>
        <Link to="/" className={secondaryBtn}>Zur Übersicht</Link>
      </ResultView>
    );
  }

  return (
    <LessonRunner
      title="Tageslektion"
      intro={[]}
      questions={questions}
      onExit={() => navigate('/')}
      onFinish={(r) => {
        recordDaily(day, r.firstTryCorrect, lessonXp(r.firstTryCorrect));
        setResult(r);
        const n = getName();
        if (n) void send(n, r);
      }}
    />
  );
}
