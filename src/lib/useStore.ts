import { useSyncExternalStore } from 'react';
import { today } from './dates.ts';
import type { Placement } from './lessons.ts';
import {
  emptyProgress,
  finishLesson as finishLessonState,
  isValidProgress,
  isValidProgressV1,
  load,
  migrate,
  recordAnswer,
  recordDaily as recordDailyState,
  save,
  setPlacement as setPlacementState,
  gradeCard as gradeCardState,
  addXp as addXpState,
  startLesson as startLessonState,
  type Progress,
} from './store.ts';

function getStorage(): Storage | undefined {
  return typeof window !== 'undefined' ? window.localStorage : undefined;
}

let currentProgress: Progress = load(getStorage());
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Progress {
  return currentProgress;
}

function commit(next: Progress): void {
  currentProgress = next;
  save(getStorage(), currentProgress);
  for (const listener of listeners) {
    listener();
  }
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function answer(key: string, correct: boolean): void {
  commit(recordAnswer(currentProgress, key, correct, today()));
}

export function addXp(xp: number): void {
  commit(addXpState(currentProgress, xp, today()));
}

export function gradeCard(id: string, correct: boolean): void {
  commit(gradeCardState(currentProgress, id, correct, today()));
}

export function startLesson(id: string): void {
  commit(startLessonState(currentProgress, id));
}

export function finishLesson(id: string, pct: number, xp: number): void {
  commit(finishLessonState(currentProgress, id, pct, xp, today()));
}

export function setPlacement(placement: Placement): void {
  commit(setPlacementState(currentProgress, placement, today()));
}

export function recordDaily(date: string, score: number, xp: number): void {
  commit(recordDailyState(currentProgress, date, score, xp, today()));
}

export function resetProgress(): void {
  commit(emptyProgress());
}

export function exportProgress(): string {
  return JSON.stringify(currentProgress, null, 2);
}

export function importProgress(json: string): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Die Datei enthält kein gültiges JSON.');
  }
  if (isValidProgress(parsed)) {
    commit(parsed);
    return;
  }
  if (isValidProgressV1(parsed)) {
    commit(migrate(parsed));
    return;
  }
  throw new Error('Ungültiges Sicherungsformat (erwartet Version 1 oder 2).');
}
