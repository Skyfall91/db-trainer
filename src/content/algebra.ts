// Aufgaben zur Relationalen Algebra (Projektion π, Selektion σ, Umbenennung): Skript 09 und 7. Übungsblatt.
// Die Aufgaben sind als Ausdruck beschrieben. Anzeige, Ergebnis und falsche Antwortmöglichkeiten werden
// daraus berechnet, die Loesung ist also nie von Hand geraten.

export type Op = '<' | '≤' | '>' | '≥' | '=' | '≠';
export type Val = string | number | { show: string; num: number };
export type Cond = { col: string; op: Op; val: Val };
export type Expr = Cond | { and: Expr[] } | { or: Expr[] };
export interface ProjCol {
  col: string;
  as?: string;
}

export interface RaTable {
  name: string;
  columns: string[];
  rows: (string | number)[][];
}
export interface RaTask {
  id: string;
  table: string;
  /** Anfrage in Worten */
  text: string;
  cols?: ProjCol[];
  where?: Expr;
}

export const raTables: Record<string, RaTable> = {
  Adoptant: {
    name: 'Adoptant',
    columns: ['AdoptantID', 'Vorname', 'Nachname', 'Lieblingstierart', 'Alter'],
    rows: [
      [1, 'Thomas', 'Meyer', 'Hund', 34],
      [2, 'Lisa', 'Lustig', 'Maus', 26],
      [3, 'Tina', 'Schmidt', 'Pferd', 55],
      [4, 'Jonas', 'Weber', 'Ziege', 41],
    ],
  },
  Artikel: {
    name: 'Artikel',
    columns: ['ArtikelID', 'Titel', 'Kategorie', 'Preis'],
    rows: [
      [101, 'Puzzle 1000 Teile', 'Spielzeug', 15.95],
      [112, 'Kaffeetasse mit Logo', 'Küche', 14.99],
      [1, 'Shampoo', 'Hygiene', 7.5],
      [78, 'Actionfigur', 'Spielzeug', 7.5],
      [89, 'Laptop', 'Elektronik', 899.99],
      [37, 'Zahnbürste', 'Hygiene', 6.99],
      [56, 'Geschirrtuch', 'Haushalt', 5.5],
      [29, 'Staubsauger', 'Haushalt', 150],
    ],
  },
  Person: {
    name: 'Person',
    columns: ['PNR', 'Name', 'Alter', 'Gehalt', 'ANR'],
    rows: [
      [406, 'Coy', 47, 50700, 'K55'],
      [123, 'Müller', 32, 43500, 'K51'],
      [829, 'Schmid', 36, 45200, 'K53'],
      [574, 'Abel', 28, 36000, 'K55'],
    ],
  },
};

const c = (col: string, op: Op, val: Val): Cond => ({ col, op, val });
const and = (...e: Expr[]): Expr => ({ and: e });
const or = (...e: Expr[]): Expr => ({ or: e });

export const raTasks: RaTask[] = [
  { id: 'adopt-vorname', table: 'Adoptant', text: 'Der Vorname aller Adoptanten.', cols: [{ col: 'Vorname' }] },
  { id: 'adopt-tier-alter', table: 'Adoptant', text: 'Die Lieblingstierart und das Alter aller Adoptanten.', cols: [{ col: 'Lieblingstierart' }, { col: 'Alter' }] },
  {
    id: 'adopt-umbenennen',
    table: 'Adoptant',
    text: 'Die AdoptantID, umbenannt zu AdoptantNummer, mit dem Alter des Adoptanten.',
    cols: [{ col: 'AdoptantID', as: 'AdoptantNummer' }, { col: 'Alter' }],
  },
  { id: 'adopt-aelter-30', table: 'Adoptant', text: 'Alle Informationen zu den Adoptanten, die älter als 30 Jahre sind.', where: c('Alter', '>', 30) },
  { id: 'adopt-jung', table: 'Adoptant', text: 'Der Vorname aller Adoptanten, die jünger als 35 sind.', cols: [{ col: 'Vorname' }], where: c('Alter', '<', 35) },
  {
    id: 'adopt-oder',
    table: 'Adoptant',
    text: 'Der Nachname aller Adoptanten, die die AdoptantID 4 haben oder über 50 Jahre alt sind.',
    cols: [{ col: 'Nachname' }],
    where: or(c('AdoptantID', '=', 4), c('Alter', '>', 50)),
  },
  {
    id: 'artikel-preis',
    table: 'Artikel',
    text: 'Die ID aller Artikel, die zwischen 10 € und 30 € (inklusive) kosten.',
    cols: [{ col: 'ArtikelID' }],
    where: and(c('Preis', '≥', 10), c('Preis', '≤', 30)),
  },
  {
    id: 'artikel-nicht-haushalt',
    table: 'Artikel',
    text: 'Der Titel aller Artikel, umbenannt zu Name, die nicht in der Kategorie Haushalt sind.',
    cols: [{ col: 'Titel', as: 'Name' }],
    where: c('Kategorie', '≠', 'Haushalt'),
  },
  {
    id: 'artikel-spielzeug',
    table: 'Artikel',
    text: 'Titel und Preis aller Artikel der Kategorie Spielzeug, deren Preis kleiner als 50 / 3,73 ist.',
    cols: [{ col: 'Titel' }, { col: 'Preis' }],
    where: and(c('Preis', '<', { show: '(50 / 3.73)', num: 50 / 3.73 }), c('Kategorie', '=', 'Spielzeug')),
  },
  {
    id: 'artikel-kombi',
    table: 'Artikel',
    text: 'Titel (umbenannt zu Produktname) und ArtikelID (umbenannt zu Produktnummer) aller Artikel der Kategorie Haushalt oder Hygiene, die zwischen 5 € und 10 € kosten, aber nicht genau 7,50 €.',
    cols: [{ col: 'Titel', as: 'Produktname' }, { col: 'ArtikelID', as: 'Produktnummer' }],
    where: and(or(c('Kategorie', '=', 'Haushalt'), c('Kategorie', '=', 'Hygiene')), c('Preis', '≥', 5), c('Preis', '≤', 10), c('Preis', '≠', 7.5)),
  },
  { id: 'person-k55', table: 'Person', text: 'Alle Informationen zu den Personen der Abteilung K55.', where: c('ANR', '=', 'K55') },
  {
    id: 'person-jung-arm',
    table: 'Person',
    text: 'Name und Gehalt der Personen, die jünger als 35 sind und weniger als 2 · 20000 verdienen.',
    cols: [{ col: 'Name' }, { col: 'Gehalt' }],
    where: and(c('Alter', '<', 35), c('Gehalt', '<', { show: '(2 * 20000)', num: 40000 })),
  },
  {
    id: 'person-alt-oder',
    table: 'Person',
    text: 'Name und Gehalt der Personen, die älter als 40 sind oder weniger als 50000 verdienen.',
    cols: [{ col: 'Name' }, { col: 'Gehalt' }],
    where: or(c('Alter', '>', 40), c('Gehalt', '<', 50000)),
  },
];

/* ---------------- Ausdruck anzeigen und auswerten ---------------- */

const valShow = (v: Val) => (typeof v === 'string' ? `'${v}'` : typeof v === 'number' ? String(v) : v.show);
const valNum = (v: Val) => (typeof v === 'object' ? v.num : v);

export function showExpr(e: Expr, top = true): string {
  if ('col' in e) return `${e.col} ${e.op} ${valShow(e.val)}`;
  const parts = ('and' in e ? e.and : e.or).map((x) => showExpr(x, false));
  const s = parts.join('and' in e ? ' ∧ ' : ' ∨ ');
  return top ? s : `(${s})`;
}

export function showTask(t: Pick<RaTask, 'table' | 'cols' | 'where'>): string {
  const sel = t.where ? `σ_{${showExpr(t.where)}}(${t.table})` : t.table;
  if (!t.cols) return t.where ? sel : t.table;
  const cols = t.cols.map((x) => (x.as ? `${x.col} ↔ ${x.as}` : x.col)).join(', ');
  return `π_{${cols}}(${sel})`;
}

function test(e: Expr, row: Record<string, string | number>): boolean {
  if ('and' in e) return e.and.every((x) => test(x, row));
  if ('or' in e) return e.or.some((x) => test(x, row));
  const a = row[e.col];
  const b = valNum(e.val);
  switch (e.op) {
    case '<':
      return a < b;
    case '≤':
      return a <= b;
    case '>':
      return a > b;
    case '≥':
      return a >= b;
    case '=':
      return a === b;
    case '≠':
      return a !== b;
  }
}

/** Indizes der Zeilen der Ausgangstabelle, die die Selektion erfüllen */
export function selectedRows(t: Pick<RaTask, 'table' | 'where'>): number[] {
  const tab = raTables[t.table];
  return tab.rows.flatMap((r, i) => {
    const row = Object.fromEntries(tab.columns.map((cn, k) => [cn, r[k]]));
    return !t.where || test(t.where, row) ? [i] : [];
  });
}

export interface RaResult {
  columns: string[];
  rows: (string | number)[][];
}
export function evaluate(t: Pick<RaTask, 'table' | 'cols' | 'where'>): RaResult {
  const tab = raTables[t.table];
  const idx = selectedRows(t);
  const cols: ProjCol[] = t.cols ?? tab.columns.map((col) => ({ col }));
  return {
    columns: cols.map((x) => x.as ?? x.col),
    rows: idx.map((i) => cols.map((x) => tab.rows[i][tab.columns.indexOf(x.col)])),
  };
}
const resultKey = (r: RaResult) => JSON.stringify([r.columns, r.rows]);

/* ---------------- Falsche Antwortmoeglichkeiten ---------------- */

const FLIP: Record<Op, Op> = { '<': '>', '≤': '≥', '>': '<', '≥': '≤', '=': '≠', '≠': '=' };

function mutateExpr(e: Expr, path: number[], mode: 'flip' | 'joiner' | 'shift'): Expr {
  if (path.length === 0) {
    if ('col' in e) {
      if (mode === 'flip') return { ...e, op: FLIP[e.op] };
      if (mode === 'shift' && typeof e.val === 'number') return { ...e, val: e.val + (e.val >= 10 ? 10 : 1) };
      return e;
    }
    if (mode === 'joiner') return 'and' in e ? { or: e.and } : { and: e.or };
    return e;
  }
  const [i, ...rest] = path;
  if ('and' in e) return { and: e.and.map((x, k) => (k === i ? mutateExpr(x, rest, mode) : x)) };
  if ('or' in e) return { or: e.or.map((x, k) => (k === i ? mutateExpr(x, rest, mode) : x)) };
  return e;
}

function leafPaths(e: Expr, prefix: number[] = []): number[][] {
  if ('col' in e) return [prefix];
  return ('and' in e ? e.and : e.or).flatMap((x, i) => leafPaths(x, [...prefix, i]));
}
function nodePaths(e: Expr, prefix: number[] = []): number[][] {
  if ('col' in e) return [];
  return [prefix, ...('and' in e ? e.and : e.or).flatMap((x, i) => nodePaths(x, [...prefix, i]))];
}

/** Falsche Ausdruecke zur Aufgabe, jeweils mit anderem Ergebnis als die richtige Antwort */
export function distractors(t: RaTask): RaTask[] {
  const right = resultKey(evaluate(t));
  const tab = raTables[t.table];
  const cands: RaTask[] = [];
  if (t.where) {
    for (const p of leafPaths(t.where)) {
      cands.push({ ...t, where: mutateExpr(t.where, p, 'flip') });
      cands.push({ ...t, where: mutateExpr(t.where, p, 'shift') });
    }
    for (const p of nodePaths(t.where)) cands.push({ ...t, where: mutateExpr(t.where, p, 'joiner') });
    cands.push({ ...t, where: undefined });
  }
  if (t.cols) {
    const rest = tab.columns.filter((cn) => !t.cols!.some((x) => x.col === cn));
    cands.push({ ...t, cols: t.cols.map((x) => ({ col: x.col })).slice(0, 1).concat(rest.slice(0, 1).map((col) => ({ col }))) });
    cands.push({ ...t, cols: t.cols.length > 1 ? [...t.cols].reverse() : rest.slice(0, 1).map((col) => ({ col })) });
    if (t.cols.some((x) => x.as)) cands.push({ ...t, cols: t.cols.map((x) => ({ col: x.col })) });
    // eine Spalte durch eine andere ersetzen
    for (const r of rest) for (let i = 0; i < t.cols.length; i++) cands.push({ ...t, cols: t.cols.map((x, k): ProjCol => (k === i ? { col: r } : { col: x.col, as: x.as })) });
    // zusaetzliche Spalte ausgeben
    for (const r of rest) cands.push({ ...t, cols: [...t.cols, { col: r }] });
  } else cands.push({ ...t, cols: [{ col: tab.columns[1] }] });
  const seen = new Set<string>([showTask(t)]);
  const out: RaTask[] = [];
  for (const k of cands) {
    const s = showTask(k);
    if (seen.has(s) || resultKey(evaluate(k)) === right) continue;
    seen.add(s);
    out.push(k);
  }
  return out;
}
