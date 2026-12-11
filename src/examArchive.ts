// Abgegebene Probeklausuren mit allen Antworten, damit man sie später wieder ansehen kann (nur auf diesem Gerät).
import type { ExamState, ItemResult } from './exam/exam';

export interface ArchivedExam {
  id: string;
  state: ExamState;
  results: Record<string, ItemResult>;
}

const KEY = 'dbt:exam-archive';
const MAX = 30;

export function loadArchive(): ArchivedExam[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((a) => a?.id && a.state?.submittedAt && a.results) : [];
  } catch {
    return [];
  }
}

export function archiveExam(entry: ArchivedExam, list = loadArchive()) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...list.filter((a) => a.id !== entry.id), entry].slice(-MAX)));
  } catch {
    /* Speicher voll: Ergebnis bleibt trotzdem im Fortschritt */
  }
}

export function removeArchived(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(loadArchive().filter((a) => a.id !== id)));
  } catch {
    /* ignorieren */
  }
}

export function clearArchive() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignorieren */
  }
}
