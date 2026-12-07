// Lernstand: geloeste Uebungen, Ergebnisse je Aufgabe (wie im Fragenkatalog einer
// Fuehrerschein-App) und die Historie der Probeklausuren.
//
// Speicherort:
//   - immer im Browser (localStorage)
//   - zusaetzlich in der Lernplattform, wenn der Trainer als SCORM-Paket laeuft
//     (z. B. in einem LMS): dann haengt der Fortschritt am Login der Person und ist
//     auf jedem Geraet verfuegbar. Es werden keine Daten an Dritte uebertragen.
//   - Export/Import als Datei fuer den Wechsel zwischen Geraeten ausserhalb von Lernplattform

import { useSyncExternalStore } from 'react';
import { FULL_EXAM_CHAPTERS, type Chapter } from './content/mcQuestions';
import { readSuspendData, scormActive, suspendLimit, writeSuspendData } from './scorm';

/** [gesehen, richtig, Serie richtig in Folge, zuletzt (Unix-Sekunden)] */
export type ItemStat = [number, number, number, number];

export interface MistakeEntry {
  id: string;
  topicId: string;
  chapter: Chapter;
  kind: string;
  failedAt: number;
  lastTriedAt: number;
  attempts: number;
  /** 0 = noch nicht richtig wiederholt, 1 = einmal, 2 = aus dem aktiven Stapel entfernt */
  streak: number;
  replayId?: string;
}

/** Nur Generierungsmetadaten fuer wiederherstellbare, dynamische MCT-Aufgaben. */
export interface ExamReplay {
  seed: number;
  chapters: Chapter[];
  minutes: number;
  allowRun: boolean;
  mctOrder: 'chapter' | 'mixed';
  avoid: string[];
}

export interface ExamMistakeResult {
  id: string;
  right: boolean;
  topicId: string;
  chapter: Chapter;
  kind: string;
}

export interface ExamAttempt {
  /** eindeutige ID (Seed + Start) */
  id: string;
  /** Abgabe (Unix-Sekunden) */
  t: number;
  /** Minuten */
  m: number;
  /** Kapitel */
  c: Chapter[];
  /** Punkte, Maximum */
  p: number;
  x: number;
  /** Punkte je Kapitel: [erreicht, maximal] */
  k: Partial<Record<Chapter, [number, number]>>;
}

export interface ProgressData {
  v: 1;
  done: string[];
  items: Record<string, ItemStat>;
  exams: ExamAttempt[];
  /** Optional fuer Abwaertskompatibilitaet mit bisherigen Exportdateien. */
  mistakes?: Record<string, MistakeEntry>;
  replays?: Record<string, ExamReplay>;
}

const KEY = 'dbt:progress';
const empty = (): ProgressData => ({ v: 1, done: [], items: {}, exams: [], mistakes: {}, replays: {} });

/* ---------------- Laden und Zusammenfuehren ---------------- */

function parse(raw: string | null): ProgressData | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as ProgressData;
    if (d && d.v === 1 && Array.isArray(d.done) && Array.isArray(d.exams) && d.items) {
      const mistakes = Object.fromEntries(
        Object.entries(d.mistakes ?? {}).filter(
          ([id, m]) =>
            !!m &&
            typeof m.id === 'string' &&
            m.id === id &&
            typeof m.topicId === 'string' &&
            typeof m.chapter === 'string' &&
            typeof m.kind === 'string' &&
            Number.isFinite(m.failedAt) &&
            Number.isFinite(m.lastTriedAt) &&
            Number.isFinite(m.attempts) &&
            Number.isFinite(m.streak),
        ),
      );
      const replays = Object.fromEntries(
        Object.entries(d.replays ?? {}).filter(
          ([id, r]) =>
            typeof id === 'string' &&
            !!r &&
            Number.isFinite(r.seed) &&
            Array.isArray(r.chapters) &&
            Number.isFinite(r.minutes) &&
            typeof r.allowRun === 'boolean' &&
            (r.mctOrder === 'chapter' || r.mctOrder === 'mixed') &&
            Array.isArray(r.avoid) &&
            r.avoid.every((x) => typeof x === 'string'),
        ),
      );
      return { ...d, mistakes, replays };
    }
  } catch {
    /* ungueltig */
  }
  return null;
}

/** Vereinigt zwei Staende (z. B. Browser und Lernplattform): nichts geht verloren. */
export function mergeProgress(a: ProgressData, b: ProgressData): ProgressData {
  const items: Record<string, ItemStat> = { ...a.items };
  for (const [k, s] of Object.entries(b.items)) if (!items[k] || s[3] > items[k][3]) items[k] = s;
  const exams = [...a.exams];
  for (const e of b.exams) if (!exams.some((x) => x.id === e.id)) exams.push(e);
  exams.sort((x, y) => x.t - y.t);
  const mistakes: Record<string, MistakeEntry> = { ...(a.mistakes ?? {}) };
  for (const [id, m] of Object.entries(b.mistakes ?? {})) {
    if (!mistakes[id] || m.lastTriedAt >= mistakes[id].lastTriedAt) mistakes[id] = m;
  }
  const replays = { ...(a.replays ?? {}), ...(b.replays ?? {}) };
  return {
    v: 1,
    done: [...new Set([...a.done, ...b.done])],
    items,
    exams,
    mistakes,
    replays: keepUsedReplays(mistakes, replays),
  };
}

function keepUsedReplays(mistakes: Record<string, MistakeEntry>, replays: Record<string, ExamReplay>) {
  const used = new Set(Object.values(mistakes).filter((m) => m.streak < 2 && m.replayId).map((m) => m.replayId!));
  return Object.fromEntries(Object.entries(replays).filter(([id]) => used.has(id)));
}

export const openMistakes = (d: ProgressData = getProgress()) => Object.values(d.mistakes ?? {}).filter((m) => m.streak < 2);

function loadLocal(): ProgressData {
  let data: ProgressData | null = null;
  try {
    data = parse(localStorage.getItem(KEY));
    // Uebernahme aus der ersten Prototyp-Version (einzelne Schluessel dbt:done:*)
    if (!data) {
      data = empty();
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith('dbt:done:')) data.done.push(k.slice(9));
      }
    }
  } catch {
    /* Speicher gesperrt */
  }
  return data ?? empty();
}

let state: ProgressData = empty();
let initialized = false;
const listeners = new Set<() => void>();

function ensureInit() {
  if (initialized) return;
  initialized = true;
  state = loadLocal();
  const remote = parse(readSuspendData());
  if (remote) state = mergeProgress(state, remote);
}

/** Kompakte Fassung fuer SCORM 1.2 (4096 Zeichen): aelteste Klausuren zuerst kuerzen. */
export function compactForLimit(d: ProgressData, limit: number): string {
  let copy: ProgressData = {
    ...d,
    exams: [...d.exams],
    mistakes: { ...(d.mistakes ?? {}) },
    replays: keepUsedReplays(d.mistakes ?? {}, d.replays ?? {}),
  };
  let s = JSON.stringify(copy);
  while (s.length > limit && copy.exams.length > 5) {
    copy.exams.shift();
    s = JSON.stringify(copy);
  }
  if (s.length > limit) {
    // Notfall: aelteste Fragenstatistiken weglassen
    const entries = Object.entries(copy.items).sort((x, y) => y[1][3] - x[1][3]);
    while (s.length > limit && entries.length) {
      entries.pop();
      copy = { ...copy, items: Object.fromEntries(entries) };
      s = JSON.stringify(copy);
    }
  }
  if (s.length > limit) {
    // Bei engen SCORM-Limits zuerst erledigte, dann aelteste Fehler aus dem suspend_data weglassen.
    const order = Object.entries(copy.mistakes ?? {}).sort((a, b) => Number(a[1].streak < 2) - Number(b[1].streak < 2) || a[1].lastTriedAt - b[1].lastTriedAt);
    for (const [id] of order) {
      const mistakes = { ...(copy.mistakes ?? {}) };
      delete mistakes[id];
      copy = { ...copy, mistakes, replays: keepUsedReplays(mistakes, copy.replays ?? {}) };
      s = JSON.stringify(copy);
      if (s.length <= limit) break;
    }
  }
  return s;
}

function persist() {
  const json = JSON.stringify(state);
  try {
    localStorage.setItem(KEY, json);
  } catch {
    /* ignorieren */
  }
  if (scormActive()) writeSuspendData(compactForLimit(state, suspendLimit()));
  listeners.forEach((l) => l());
}

function update(fn: (d: ProgressData) => ProgressData) {
  ensureInit();
  state = fn(state);
  persist();
}

/* ---------------- Oeffentliche API ---------------- */

export function getProgress(): ProgressData {
  ensureInit();
  return state;
}

export function useProgress(): ProgressData {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getProgress,
    getProgress,
  );
}

export function isDone(id: string): boolean {
  return getProgress().done.includes(id);
}

export function markDone(id: string) {
  if (isDone(id)) return;
  update((d) => ({ ...d, done: [...d.done, id] }));
}

const now = () => Math.floor(Date.now() / 1000);

/** Ergebnis einer Aufgabe (Probeklausur oder Fragen lernen) eintragen */
export function recordItem(id: string, right: boolean) {
  update((d) => {
    const [seen, ok, streak] = d.items[id] ?? [0, 0, 0, 0];
    return { ...d, items: { ...d.items, [id]: [seen + 1, ok + (right ? 1 : 0), right ? streak + 1 : 0, now()] } };
  });
}

/** Probeklausur eintragen (einmalig pro Klausur) inkl. Ergebnis je Aufgabe */
export function recordExam(
  attempt: ExamAttempt,
  itemResults: { id: string; right: boolean }[],
  mistakeResults: ExamMistakeResult[] = [],
  replay?: ExamReplay,
): boolean {
  ensureInit();
  if (state.exams.some((e) => e.id === attempt.id)) return false;
  update((d) => {
    const items = { ...d.items };
    for (const r of itemResults) {
      const [seen, ok, streak] = items[r.id] ?? [0, 0, 0, 0];
      items[r.id] = [seen + 1, ok + (r.right ? 1 : 0), r.right ? streak + 1 : 0, attempt.t];
    }
    const mistakes = { ...(d.mistakes ?? {}) };
    for (const r of mistakeResults) {
      const previous = mistakes[r.id];
      if (!r.right) {
        mistakes[r.id] = {
          id: r.id,
          topicId: r.topicId,
          chapter: r.chapter,
          kind: r.kind,
          failedAt: attempt.t,
          lastTriedAt: attempt.t,
          attempts: (previous?.attempts ?? 0) + 1,
          streak: 0,
          ...(replay && (r.kind === 'pick' || r.kind === 'tf') ? { replayId: attempt.id } : {}),
        };
      } else if (previous && previous.streak < 2) {
        const streak = Math.min(2, previous.streak + 1);
        mistakes[r.id] = { ...previous, lastTriedAt: attempt.t, attempts: previous.attempts + 1, streak, ...(streak === 2 ? { replayId: undefined } : {}) };
      }
    }
    const replays = { ...(d.replays ?? {}) };
    if (replay && mistakeResults.some((r) => !r.right && (r.kind === 'pick' || r.kind === 'tf'))) replays[attempt.id] = replay;
    return {
      ...d,
      items,
      mistakes,
      replays: keepUsedReplays(mistakes, replays),
      exams: [...d.exams, attempt],
    };
  });
  return true;
}

/** Eine Fehlertrainer-Wiederholung eintragen; nur volle Punkte zaehlen als richtig. */
export function recordMistakeReview(id: string, right: boolean) {
  update((d) => {
    const previous = d.mistakes?.[id];
    if (!previous || previous.streak >= 2) return d;
    const t = now();
    const streak = right ? Math.min(2, previous.streak + 1) : 0;
    const mistakes = {
      ...(d.mistakes ?? {}),
      [id]: {
        ...previous,
        failedAt: right ? previous.failedAt : t,
        lastTriedAt: t,
        attempts: previous.attempts + 1,
        streak,
        ...(streak === 2 ? { replayId: undefined } : {}),
      },
    };
    return { ...d, mistakes, replays: keepUsedReplays(mistakes, d.replays ?? {}) };
  });
}

export function deleteMistake(id: string) {
  update((d) => {
    const mistakes = { ...(d.mistakes ?? {}) };
    delete mistakes[id];
    return { ...d, mistakes, replays: keepUsedReplays(mistakes, d.replays ?? {}) };
  });
}

/** Eine einzelne Probeklausur aus dem Verlauf entfernen (die Statistik der einzelnen Fragen bleibt) */
export function deleteExam(id: string) {
  update((d) => ({ ...d, exams: d.exams.filter((e) => e.id !== id) }));
}

export function resetProgress() {
  update(() => empty());
}

export function exportProgress(): string {
  return JSON.stringify(getProgress(), null, 1);
}

/** Datei einlesen und mit dem aktuellen Stand zusammenfuehren. Liefert false bei ungueltiger Datei. */
export function importProgress(json: string): boolean {
  const d = parse(json);
  if (!d) return false;
  update((s) => mergeProgress(s, d));
  return true;
}

export function storageLabel(): string {
  return scormActive()
    ? 'Dein Fortschritt wird in deiner Lernplattform unter deinem Login gespeichert und ist auf jedem Gerät verfügbar.'
    : 'Dein Fortschritt wird nur in diesem Browser gespeichert. Mit „Fortschritt sichern“ nimmst du ihn auf ein anderes Gerät mit.';
}

/* ---------------- Auswertung ---------------- */

export type Mastery = 'neu' | 'falsch' | 'gelernt' | 'sicher';

/** Wie in Fuehrerschein-Apps: zweimal in Folge richtig = sicher */
export function mastery(s?: ItemStat): Mastery {
  if (!s || s[0] === 0) return 'neu';
  if (s[2] >= 2) return 'sicher';
  if (s[2] === 1) return 'gelernt';
  return 'falsch';
}

export const PASS_PERCENT = 50;

export const percentOf = (e: ExamAttempt) => (e.x ? (100 * e.p) / e.x : 0);
export const passed = (e: ExamAttempt) => percentOf(e) >= PASS_PERCENT;
/** Zaehlt fuer die Pruefungsreife: alle Kapitel, mindestens 60 Minuten */
export const isFull = (e: ExamAttempt) => FULL_EXAM_CHAPTERS.every((c) => e.c.includes(c)) && e.m >= 60;

/** Bestandene vollstaendige Probeklausuren in Folge (die juengsten zuerst) */
export function passStreak(exams: ExamAttempt[]): number {
  let n = 0;
  for (const e of [...exams].filter(isFull).reverse()) {
    if (!passed(e)) break;
    n++;
  }
  return n;
}

/* ---------------- Entwuerfe im Editor (nur lokal) ---------------- */

export function loadDraft(id: string, fallback: string): string {
  try {
    return localStorage.getItem(`dbt:draft:${id}`) ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveDraft(id: string, value: string) {
  try {
    localStorage.setItem(`dbt:draft:${id}`, value);
  } catch {
    /* ignorieren */
  }
}
