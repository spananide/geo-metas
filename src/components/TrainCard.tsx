import { useEffect, useRef, useState } from 'react';
import { countryById, metaById } from '../data/index.ts';
import type { TrainQuestion } from '../lib/training.ts';
import type { Meta } from '../types.ts';
import { Flag } from './Flag.tsx';
import { Photo, photoSource } from './Photo.tsx';
import { isTypingTarget } from './QuestionCard.tsx';

const countryName = (id: string) => countryById.get(id)?.name ?? id;
const trainPhoto = (meta: Meta) => meta.photos?.[1] ?? meta.photos?.[0];

function ConfusionLine({ meta }: { meta: Meta }) {
  const confusion = meta.confusions?.[0];
  if (!confusion) return null;
  return (
    <p className="text-sm text-zinc-500 dark:text-zinc-400">
      Nicht verwechseln: <Flag id={confusion.country} className="mr-1" />
      {countryName(confusion.country)} – {confusion.hint}
    </p>
  );
}

export function NewMetaCard({ meta, onNext }: { meta: Meta; onNext: () => void }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [meta.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !isTypingTarget(e.target)) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const photo = meta.photos?.[0];
  return (
    <div className="space-y-4">
      <span className="inline-block rounded-full bg-[#F5C400] px-2.5 py-0.5 text-xs font-bold text-zinc-900">Neu</span>
      {photo && <Photo image={photo} alt={meta.title} clue="mark" bleed className="[&>div]:max-h-[48vh]" />}
      <div className="flex items-center gap-2.5">
        <Flag id={meta.country} className="text-2xl" />
        <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{countryName(meta.country)}</span>
      </div>
      <p className="text-xl leading-snug font-semibold text-zinc-900 dark:text-zinc-100">{meta.title}</p>
      <p className="text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">{meta.text}</p>
      <ConfusionLine meta={meta} />
      <button type="button" onClick={onNext} className="sticky bottom-[64px] z-20 w-full rounded-2xl bg-accent md:static px-4 py-3.5 text-base font-bold text-white shadow-[0_4px_0_0_#004a31] active:translate-y-1 active:shadow-none">
        Verstanden
      </button>
    </div>
  );
}

// Parent remounts per question (key).
export function TrainCard({
  q,
  onAnswer,
  onNext,
  retry,
}: {
  q: TrainQuestion;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  retry?: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const feedback = useRef<HTMLDivElement | null>(null);
  // every question starts at the top, so its photo is fully visible
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const meta = metaById.get(q.metaId)!;
  const answered = picked !== null;
  const correct = picked === q.answer;

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    onAnswer(i === q.answer);
  };

  // desktop: bring "Weiter" into view; mobile keeps the zoomed photo in view, "Weiter" is sticky
  useEffect(() => {
    if (picked !== null && window.matchMedia('(min-width: 768px)').matches) feedback.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [picked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      if (!answered && e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        choose(Number(e.key) - 1);
      } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const state = (i: number) =>
    !answered ? 'idle' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim';
  const ring = {
    idle: 'border-zinc-200 hover:border-accent dark:border-zinc-800 dark:hover:border-teal-500',
    right: 'border-teal-500 bg-teal-50 dark:bg-teal-950/50',
    wrong: 'border-red-500 bg-red-50 dark:bg-red-950/50',
    dim: 'border-zinc-200 opacity-40 dark:border-zinc-800',
  };

  const photo = trainPhoto(meta);
  const optionPhotos =
    q.kind === 'land-foto' ? q.options.map((id) => trainPhoto(metaById.get(id)!)!) : [];
  const optionSources = [...new Set(optionPhotos.map(photoSource))];

  return (
    <div className="space-y-4">
      {retry && (
        <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          Nochmal
        </span>
      )}

      {q.kind === 'foto-land' ? (
        <>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Aus welchem Land?</h2>
          {photo && <Photo image={photo} alt={meta.title} bleed clue={answered ? 'zoom' : 'off'} className="[&>div]:max-h-[42vh]" />}
          <p className="text-lg leading-snug font-semibold text-zinc-900 dark:text-zinc-100">{meta.title}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {q.options.map((cid, i) => (
              <button
                key={cid}
                type="button"
                disabled={answered}
                onClick={() => choose(i)}
                className={`flex min-h-[60px] items-center gap-2.5 rounded-2xl border-2 bg-white px-3 py-2.5 text-left transition-colors duration-150 active:translate-y-px dark:bg-zinc-950 ${ring[state(i)]}`}
              >
                <Flag id={cid} className="text-2xl" />
                <span className="min-w-0 text-[15px] leading-tight font-semibold break-words text-zinc-900 dark:text-zinc-100">
                  {countryName(cid)}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-zinc-900 dark:text-zinc-100">
            <Flag id={q.country} className="text-2xl" />
            <span className="min-w-0">Welches Foto ist aus {countryName(q.country)}?</span>
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {q.options.map((mid, i) => {
              const m = metaById.get(mid)!;
              return (
                <button
                  key={mid}
                  type="button"
                  disabled={answered}
                  onClick={() => choose(i)}
                  className={`overflow-hidden rounded-2xl border-[3px] bg-white text-left transition-colors duration-150 active:translate-y-px dark:bg-zinc-950 ${ring[state(i)]}`}
                >
                  <img src={optionPhotos[i].src} alt="" loading="eager" className={`aspect-[4/3] w-full bg-zinc-100 ${optionPhotos[i].source === 'mapillary' ? 'object-cover' : 'object-contain'}`} />
                  <span className="block px-2 py-1.5 text-xs leading-snug font-medium text-zinc-700 line-clamp-2 dark:text-zinc-300">
                    {answered && <Flag id={m.country} className="mr-1" />}
                    {m.title}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="truncate text-[11px] text-zinc-400 dark:text-zinc-500">
            Fotos: {optionPhotos.map((p) => p.credit).join(', ')} · {optionSources.join(' / ')}
          </p>
        </>
      )}

      {answered && (
        <div ref={feedback} className={`scroll-mb-24 space-y-3 rounded-2xl p-4 md:scroll-mb-4 ${correct ? 'bg-teal-50 dark:bg-teal-950/40' : 'bg-red-50 dark:bg-red-950/40'}`}>
          <p className={`text-lg font-bold ${correct ? 'text-teal-800 dark:text-teal-300' : 'text-red-700 dark:text-red-300'}`}>
            {correct ? 'Richtig!' : q.kind === 'land-foto' ? 'Falsch – richtig ist das grün markierte Foto.' : `Falsch – das ist ${countryName(meta.country)}.`}
          </p>
          {q.kind === 'land-foto' && (
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{meta.title}</p>
          )}
          <p className="text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">{meta.text}</p>
          <ConfusionLine meta={meta} />
          <button
            type="button"
            onClick={onNext}
            className={`sticky bottom-[64px] z-20 w-full rounded-2xl px-4 py-3.5 text-base font-bold text-white active:translate-y-1 md:static ${
              correct ? 'bg-accent shadow-[0_4px_0_0_#004a31]' : 'bg-red-600 shadow-[0_4px_0_0_#991b1b]'
            } active:shadow-none`}
          >
            Weiter
          </button>
        </div>
      )}
    </div>
  );
}
