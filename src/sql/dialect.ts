// Oracle-Dialekt fuer Abfragen und DML auf SQLite.
// - Oracle-Funktionen aus dem Syntaxdiagramm (NVL, TO_DATE, TO_CHAR, LPAD, ...)
// - SYSDATE, DUAL, DATE-Literale, MINUS, FETCH FIRST
// - Ablehnung von Nicht-Oracle-Syntax (LIMIT, AS bei Tabellenaliasen)
// - GROUP-BY-Pruefung wie Oracle (ORA-00979 / ORA-00937); SQLite waere hier nachsichtig

import type { Database } from 'sql.js';
import { OracleError, splitTopLevel } from './oracle';

/* ---------------- Funktionen ---------------- */

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * Wandelt einen Datumstext gemaess Oracle-Formatmaske in ISO (YYYY-MM-DD, mit Uhrzeit wenn die Maske HH enthaelt).
 * Wie in Oracle: fehlt der Monat, gilt der aktuelle Monat; fehlt der Tag, gilt der 1.
 */
export function toDate(value: unknown, fmt: unknown = 'DD.MM.YYYY', withTime = false): string | null {
  if (value == null) return null;
  const s = String(value).trim();
  const f = String(fmt).toUpperCase();
  const order: string[] = [];
  const escape = f.replace(/[.\\^$*+?()[\]{}|]/g, (c) => (/[A-Z]/.test(c) ? c : `\\${c}`));
  const pattern = escape.replace(/YYYY|RRRR|YY|RR|MM|DD|HH24|HH12|HH|MI|SS/g, (t) => {
    order.push(t);
    return t.length === 4 && t !== 'HH24' && t !== 'HH12' ? '(\\d{4})' : '(\\d{1,2})';
  });
  const m = s.match(new RegExp(`^${pattern}$`));
  if (!m) throw new Error(`TO_DATE: "${s}" passt nicht zur Formatmaske "${fmt}"`);
  const now = new Date();
  let y = now.getFullYear(),
    mo = now.getMonth() + 1,
    d = 1,
    hh = 0,
    mi = 0,
    ss = 0;
  order.forEach((t, i) => {
    const v = Number(m[i + 1]);
    if (t === 'DD') d = v;
    else if (t === 'MM') mo = v;
    else if (t === 'HH24' || t === 'HH12' || t === 'HH') hh = v;
    else if (t === 'MI') mi = v;
    else if (t === 'SS') ss = v;
    else y = t.length === 2 ? (v < 50 ? 2000 + v : 1900 + v) : v;
  });
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || hh > 23 || mi > 59 || ss > 59) throw new Error('TO_DATE: ungültiges Datum');
  const day = `${y}-${pad2(mo)}-${pad2(d)}`;
  return withTime || /HH|MI|SS/.test(f) ? `${day} ${pad2(hh)}:${pad2(mi)}:${pad2(ss)}` : day;
}

export function toChar(value: unknown, fmt?: unknown): string | null {
  if (value == null) return null;
  const s = String(value);
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}):(\d{2}))?/);
  if (!fmt || !iso) return s;
  return String(fmt)
    .toUpperCase()
    .replace(/YYYY|RRRR|YY|RR|MM|DD|HH24|HH12|HH|MI|SS/g, (t) => {
      switch (t) {
        case 'YYYY':
        case 'RRRR':
          return iso[1];
        case 'YY':
        case 'RR':
          return iso[1].slice(2);
        case 'MM':
          return iso[2];
        case 'DD':
          return iso[3];
        case 'HH24':
          return iso[4] ?? '00';
        case 'MI':
          return iso[5] ?? '00';
        case 'SS':
          return iso[6] ?? '00';
        default:
          return pad2(((Number(iso[4] ?? 0) + 11) % 12) + 1);
      }
    });
}

export function registerOracleFunctions(db: Database) {
  db.create_function('NVL', (a: unknown, b: unknown) => (a == null ? b : a) as never);
  db.create_function('TO_DATE', (v: unknown, f: unknown) => toDate(v, f ?? 'DD.MM.YYYY') as never);
  db.create_function('TO_TIMESTAMP', (v: unknown, f: unknown) => toDate(v, f ?? 'YYYY-MM-DD HH24:MI:SS', true) as never);
  db.create_function('TO_CHAR', (v: unknown, f: unknown) => toChar(v, f) as never);
  db.create_function('TO_NUMBER', (v: unknown) => (v == null ? null : Number(String(v).replace(',', '.'))) as never);
  db.create_function('LPAD', (s: unknown, n: unknown, c: unknown) =>
    s == null ? null : (String(s).padStart(Number(n), c == null ? ' ' : String(c)).slice(0, Number(n)) as never),
  );
  db.create_function('RPAD', (s: unknown, n: unknown, c: unknown) =>
    s == null ? null : (String(s).padEnd(Number(n), c == null ? ' ' : String(c)).slice(0, Number(n)) as never),
  );
  const regexpLike = (s: unknown, p: unknown, f?: unknown) => {
    if (s == null || p == null) return null as never;
    try {
      return (new RegExp(String(p), /i/.test(String(f ?? '')) ? 'i' : '').test(String(s)) ? 1 : 0) as never;
    } catch {
      return 0 as never;
    }
  };
  // SQLite unterscheidet Funktionen nach der Anzahl der Argumente: REGEXP_LIKE(text, muster [, flags])
  db.create_function('REGEXP_LIKE', (s: unknown, p: unknown) => regexpLike(s, p));
  db.create_function('REGEXP_LIKE', (s: unknown, p: unknown, f: unknown) => regexpLike(s, p, f));
  // Datumsfunktionen und Rundung wie in Oracle
  const ymd = (v: unknown) => {
    const m = String(v ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
  };
  const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  // MONTHS_BETWEEN(a, b): ganze Monate plus Resttage als Bruchteil von 31 (bei gleichem Tag oder zwei Monatsenden ganzzahlig)
  db.create_function('MONTHS_BETWEEN', (a: unknown, b: unknown) => {
    const x = ymd(a);
    const y = ymd(b);
    if (!x || !y) return null as never;
    const months = (x.y - y.y) * 12 + (x.m - y.m);
    const lastX = x.d === daysIn(x.y, x.m);
    const lastY = y.d === daysIn(y.y, y.m);
    if (x.d === y.d || (lastX && lastY)) return months as never;
    return (months + (x.d - y.d) / 31) as never;
  });
  db.create_function('FLOOR', (n: unknown) => (n == null ? null : Math.floor(Number(n))) as never);
  db.create_function('CEIL', (n: unknown) => (n == null ? null : Math.ceil(Number(n))) as never);
  db.create_function('TRUNC', (n: unknown) => (n == null ? null : Math.trunc(Number(n))) as never);
  db.create_function('TRUNC', (n: unknown, d: unknown) => {
    if (n == null) return null as never;
    const f = 10 ** Number(d ?? 0);
    return (Math.trunc(Number(n) * f) / f) as never;
  });
  // Oracle: LIKE unterscheidet Gross-/Kleinschreibung, SQLite standardmaessig nicht
  db.exec('PRAGMA case_sensitive_like=ON');
  // DUAL wie in Oracle
  db.exec("CREATE TABLE IF NOT EXISTS DUAL (DUMMY VARCHAR2(1)); INSERT INTO DUAL VALUES ('X');");
}

/* ---------------- Textwerkzeuge ---------------- */

/** Ersetzt Inhalte von Zeichenketten durch Platzhalter gleicher Laenge (fuer Suche). */
function maskStrings(sql: string): string {
  return sql.replace(/'(?:[^']|'')*'/g, (m) => "'" + ' '.repeat(m.length - 2) + "'");
}

/** Wendet fn nur auf Teile ausserhalb von Zeichenketten an. */
function outsideStrings(sql: string, fn: (part: string) => string): string {
  return sql
    .split(/('(?:[^']|'')*')/g)
    .map((part, i) => (i % 2 === 1 ? part : fn(part)))
    .join('');
}

/** Maskiert zusaetzlich alles in Klammern (nur oberste Ebene bleibt sichtbar). */
function maskNested(sql: string): string {
  const s = maskStrings(sql);
  let depth = 0;
  let out = '';
  for (const c of s) {
    if (c === '(') {
      depth++;
      out += depth === 1 ? '(' : ' ';
    } else if (c === ')') {
      out += depth === 1 ? ')' : ' ';
      depth--;
    } else out += depth > 0 ? ' ' : c;
  }
  return out;
}

/* ---------------- Umschreiben und Ablehnen ---------------- */

/** Datum - SYSDATE und SYSDATE - Datum (Differenz in Tagen), SYSDATE +/- n Tage */
const OPERAND = String.raw`(?:'[^']*'|(?:[\p{L}_][\p{L}\p{N}_$#]*\.)?[\p{L}_][\p{L}\p{N}_$#]*)`;
const DATE_MINUS_SYSDATE = new RegExp(String.raw`(?<![\p{L}\p{N}_$#.'])(?:(${OPERAND})\s*-\s*date\('now'\)|date\('now'\)\s*-\s*(${OPERAND}))(?![\p{L}\p{N}_$#.(])`, 'giu');


/** Oracle: Vergleich mit ANY/SOME/ALL gegen eine Unterabfrage; SQLite kennt das nicht. */
function rewriteAnyAll(stmt: string): string {
  const re = /(<=|>=|<>|!=|=|<|>)\s*(ANY|SOME|ALL)\s*\(/gi;
  let out = stmt;
  for (let guard = 0; guard < 20; guard++) {
    const masked = maskStrings(out);
    re.lastIndex = 0;
    const m = re.exec(masked);
    if (!m) break;
    const open = m.index + m[0].length - 1;
    let depth = 0;
    let close = -1;
    for (let i = open; i < masked.length; i++) {
      if (masked[i] === '(') depth++;
      else if (masked[i] === ')' && --depth === 0) {
        close = i;
        break;
      }
    }
    if (close < 0) break;
    const op = m[1] === '!=' ? '<>' : m[1];
    const all = m[2].toUpperCase() === 'ALL';
    const inner = out.slice(open + 1, close);
    let repl: string;
    if ((op === '=' && !all) || (op === '<>' && all)) {
      repl = `${op === '=' ? 'IN' : 'NOT IN'} (${inner})`;
    } else {
      const sel = inner.match(/^\s*SELECT\s+(DISTINCT\s+)?/i);
      const mi = maskStrings(inner);
      const fromAt = (() => {
        let d = 0;
        for (let i = 0; i < mi.length; i++) {
          if (mi[i] === '(') d++;
          else if (mi[i] === ')') d--;
          else if (d === 0 && /^\bFROM\b/i.test(mi.slice(i, i + 5)) && (i === 0 || /\W/.test(mi[i - 1]))) return i;
        }
        return -1;
      })();
      const agg = (op === '>' || op === '>=') === !all ? 'MIN' : 'MAX';
      if (!sel || fromAt < 0 || op === '=' || op === '<>') throw new OracleError('Dieser Vergleich mit ANY oder ALL wird vom Trainer nicht unterstützt. Nutze IN, NOT IN oder einen Vergleich mit MIN/MAX.', 'ORA-00933');
      const items = splitTopLevel(inner.slice(sel[0].length, fromAt));
      if (items.length !== 1) throw new OracleError('Die Unterabfrage bei ANY oder ALL darf nur eine Spalte liefern.', 'ORA-00913');
      const col = stripAlias(items[0].trim());
      repl = `${op} (SELECT ${agg}(__c) FROM (SELECT ${sel[1] ?? ''}${col} AS __c ${inner.slice(fromAt)}))`;
    }
    out = out.slice(0, m.index) + repl + out.slice(close + 1);
  }
  return out;
}

export function rewriteQuery(stmt: string): string {
  stmt = rewriteAnyAll(stmt);
  const masked = maskStrings(stmt);
  if (/\bLIMIT\s+\d+/i.test(masked))
    throw new OracleError('LIMIT gibt es in Oracle nicht. Nutze FETCH FIRST n ROWS ONLY.', 'ORA-00933');
  if (/\b(FROM|JOIN)\s+[\p{L}_][\p{L}\p{N}_$#]*\s+AS\s+[\p{L}_]/iu.test(masked))
    throw new OracleError(
      'In Oracle steht vor einem Tabellen-Alias kein AS: FROM Kurs k statt FROM Kurs AS k. (AS ist nur bei Spaltenaliasen erlaubt.)',
      'ORA-00933',
    );
  return outsideStrings(stmt, (p) =>
    p
      .replace(/\bSYSDATE\s*([-+])\s*(\d+)\b/gi, "date('now', '$1$2 days')")
      .replace(/\bSYSDATE\b/gi, "date('now')")
      // Oracle teilt immer als Dezimalzahl (7 / 2 = 3,5), SQLite teilt zwei ganze Zahlen ganzzahlig
      .replace(/(?<![*/])\/(?![*/])/g, ' * 1.0 / ')
      .replace(/\bMINUS\b/gi, 'EXCEPT')
      .replace(/\bFETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY\b/gi, 'LIMIT $1')
      .replace(/\bOFFSET\s+(\d+)\s+ROWS?\b/gi, 'OFFSET $1'),
  )
    .replace(/\b(?:DATE|TIMESTAMP)\s+('\d{4}-\d{2}-\d{2}(?: \d{2}:\d{2}:\d{2})?')/gi, '$1')
    .replace(DATE_MINUS_SYSDATE, (_m, a: string, b: string) => (a ? `(julianday(${a}) - julianday(date('now')))` : `(julianday(date('now')) - julianday(${b}))`))
    // EXTRACT(YEAR|MONTH|DAY|HOUR|MINUTE|SECOND FROM datum) gibt es in SQLite nicht
    .replace(/\bEXTRACT\s*\(\s*(YEAR|MONTH|DAY|HOUR|MINUTE|SECOND)\s+FROM\s+((?:[^()]|\([^()]*\))+?)\s*\)/gi, (_m, unit: string, expr: string) =>
      `CAST(strftime('${{ YEAR: '%Y', MONTH: '%m', DAY: '%d', HOUR: '%H', MINUTE: '%M', SECOND: '%S' }[unit.toUpperCase() as 'YEAR']}', ${expr}) AS INTEGER)`,
    )
    // Oracle erlaubt einen Alias ohne AS auch bei UPDATE und DELETE: UPDATE Hersteller h SET ...
    .replace(/^(\s*UPDATE\s+[\p{L}_][\p{L}\p{N}_$#]*)\s+(?!SET\b)([\p{L}_][\p{L}\p{N}_$#]*)\s+SET\b/iu, '$1 AS $2 SET')
    .replace(/^(\s*DELETE\s+FROM\s+[\p{L}_][\p{L}\p{N}_$#]*)\s+(?!WHERE\b)([\p{L}_][\p{L}\p{N}_$#]*)(\s+WHERE\b)/iu, '$1 AS $2$3');
}

/* ---------------- GROUP BY wie Oracle ---------------- */

const KEYWORDS = new Set(
  'select from where and or not null is in like between as distinct case when then else end asc desc all any exists'.split(' '),
);
const AGG = /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i;

function identifiers(expr: string): string[] {
  const noStr = expr.replace(/'(?:[^']|'')*'/g, ' ');
  const ids: string[] = [];
  const re = /("?[\p{L}_][\p{L}\p{N}_$#]*"?)(\s*\.\s*"?[\p{L}_][\p{L}\p{N}_$#]*"?)?(\s*\()?/gu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(noStr))) {
    if (m[3]) continue; // Funktionsname
    const full = (m[2] ? m[2].replace(/[\s.]/g, '') : m[1]).replace(/"/g, '').toLowerCase();
    if (!KEYWORDS.has(full) && full !== "date('now')") ids.push(full);
  }
  return ids;
}

function stripAlias(item: string): string {
  const m = item.match(/^(.*\S)\s+(?:AS\s+)?("[^"]+"|[\p{L}_][\p{L}\p{N}_$#]*)$/iu);
  if (m && !/(\|\||[+\-*/,(]|\b(AND|OR|NOT|IS|IN|LIKE|THEN|ELSE|WHEN|CASE|DISTINCT|SELECT))\s*$/i.test(m[1])) return m[1];
  return item;
}

/** Prueft die oberste SELECT-Ebene auf Oracles GROUP-BY-Regeln. */
export function checkGroupBy(stmt: string) {
  const top = maskNested(stmt);
  if (!/^\s*SELECT\b/i.test(top)) return;
  if (/\b(UNION|INTERSECT|EXCEPT|MINUS)\b/i.test(top)) return;
  const fromIdx = top.search(/\bFROM\b/i);
  if (fromIdx < 0) return;
  const selStart = top.search(/\bSELECT\b/i) + 6;
  let selectPart = stmt.slice(selStart, fromIdx).trim().replace(/^(DISTINCT|ALL)\s+/i, '');
  const groupIdx = top.search(/\bGROUP\s+BY\b/i);
  const items = splitTopLevel(selectPart);
  const hasAgg = items.some((i) => AGG.test(i));
  if (groupIdx < 0 && !hasAgg) return;

  let groupIds = new Set<string>();
  if (groupIdx >= 0) {
    const after = top.slice(groupIdx);
    const endRel = after.slice(8).search(/\b(HAVING|ORDER\s+BY)\b/i);
    const groupText = stmt.slice(groupIdx, endRel < 0 ? undefined : groupIdx + 8 + endRel).replace(/^GROUP\s+BY/i, '');
    groupIds = new Set(identifiers(groupText));
  }
  for (const raw of items) {
    if (AGG.test(raw)) continue;
    const expr = stripAlias(raw.trim());
    if (/(^|\.)\*$/.test(expr))
      throw new OracleError('SELECT * ist zusammen mit GROUP BY bzw. Aggregatfunktionen nicht erlaubt.', 'ORA-00979');
    const ids = identifiers(expr);
    const missing = ids.filter((id) => !groupIds.has(id));
    if (missing.length) {
      if (groupIdx < 0)
        throw new OracleError(
          `„${expr}“ steht neben einer Aggregatfunktion, aber es gibt kein GROUP BY. Entweder ${expr} in GROUP BY aufnehmen oder entfernen.`,
          'ORA-00937',
        );
      throw new OracleError(
        `„${expr}“ ist kein GROUP-BY-Ausdruck. Jede Spalte im SELECT muss entweder in GROUP BY stehen oder in einer Aggregatfunktion (COUNT, SUM, AVG, MIN, MAX).`,
        'ORA-00979',
      );
    }
  }
}
