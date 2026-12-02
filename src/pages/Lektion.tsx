import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { LessonRunner, primaryBtn, ResultView, secondaryBtn, type LessonResult } from '../components/LessonRunner.tsx';
import { cardMetaIds, cardMetas, countries, countryById, learningPath, lessonById, lessons, metaById } from '../data/index.ts';
import {
  currentNode,
  EXAM_BONUS,
  lessonKnown,
  lessonQuestions,
  lessonXp,
  mistakesLesson,
  pathNodes,
  type Lesson,
} from '../lib/lessons.ts';
import { finishLesson, startLesson, useProgress } from '../lib/useStore.ts';
import type { Meta } from '../types.ts';

export default function Lektion() {
  const { id = '' } = useParams();
  // remount per lesson so "Nächste Lektion" starts fresh
  return <LessonPage key={id} id={id} />;
}

function LessonPage({ id }: { id: string }) {
  const navigate = useNavigate();
  const progress = useProgress();
  const [lesson] = useState<Lesson | null>(() =>
    id === 'fehler' ? mistakesLesson(progress.wrong, cardMetaIds) : (lessonById.get(id) ?? null),
  );
  const [questions] = useState(() => (lesson ? lessonQuestions(lesson, { metas: cardMetas, countries }, Math.random) : []));
  const [intro] = useState<Meta[]>(() =>
    !lesson || lesson.kind === 'fehler' || lesson.kind === 'pruefung' || (progress.lessons[id]?.done ?? 0) > 0
      ? []
      : lesson.metaIds.map((m) => metaById.get(m)).filter((m): m is Meta => Boolean(m)),
  );
  const [result, setResult] = useState<LessonResult | null>(null);

  useEffect(() => {
    if (!lesson) return;
    document.title = `${lesson.title} · Metawissen`;
    if (lesson.kind !== 'fehler') startLesson(lesson.id);
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="space-y-3 py-10 text-center">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {id === 'fehler' ? 'Keine Fehler zum Wiederholen. Gut so.' : 'Diese Lektion gibt es nicht (mehr).'}
        </p>
        <Link to="/" className="text-sm font-medium text-accent hover:underline dark:text-teal-400">
          Zur Übersicht
        </Link>
      </div>
    );
  }

  if (result) {
    const xp = lessonXp(result.firstTryCorrect) + (lesson.kind === 'pruefung' ? EXAM_BONUS : 0);
    // next stop: the following path node, else the next lesson of the same list, else wherever the path stands
    const path = pathNodes(learningPath);
    const sameGroup = lessons.filter((l) => l.kind === lesson.kind && l.group === lesson.group);
    const inPath = path.findIndex((l) => l.id === lesson.id);
    const next =
      (inPath >= 0 ? path[inPath + 1] : sameGroup[sameGroup.findIndex((l) => l.id === lesson.id) + 1]) ??
      currentNode(learningPath, progress.lessons, (l) => l.id === lesson.id || lessonKnown(l, progress.placement, metaById, countryById));
    return (
      <ResultView xp={xp} firstTryCorrect={result.firstTryCorrect} total={result.total}>
        {next && (
          <Link to={`/lektion/${next.id}`} className={primaryBtn}>
            Nächste Lektion: {next.title}
          </Link>
        )}
        <Link to="/" className={secondaryBtn}>
          Zum Lernpfad
        </Link>
      </ResultView>
    );
  }

  return (
    <LessonRunner
      title={lesson.title}
      intro={intro}
      questions={questions}
      onExit={() => navigate('/')}
      onFinish={(r) => {
        finishLesson(
          lesson.id,
          Math.round((r.firstTryCorrect / r.total) * 100),
          lessonXp(r.firstTryCorrect) + (lesson.kind === 'pruefung' ? EXAM_BONUS : 0),
        );
        setResult(r);
      }}
    />
  );
}
