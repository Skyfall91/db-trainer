import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { Session } from './session';

let SQL: SqlJsStatic;
beforeAll(async () => {
  const dir = dirname(createRequire(import.meta.url).resolve('sql.js'));
  SQL = await initSqlJs({ locateFile: (f) => join(dir, f) });
});

const first = (script: string) => {
  const s = new Session(SQL, '');
  const res = s.run(script);
  s.close();
  const last = res[res.length - 1];
  expect(last.ok, last.message).toBe(true);
  return last.rows?.[0]?.[0];
};

describe('Oracle-Funktionen der DQL-Vorlesung', () => {
  it('EXTRACT liefert Jahr, Monat und Tag als Zahl', () => {
    expect(first("SELECT EXTRACT(YEAR FROM DATE '2010-06-01') FROM DUAL;")).toBe(2010);
    expect(first("SELECT EXTRACT(MONTH FROM DATE '2010-06-01') FROM DUAL;")).toBe(6);
    expect(first("SELECT EXTRACT(DAY FROM DATE '2010-06-09') FROM DUAL;")).toBe(9);
  });
  it('EXTRACT in Verbindung mit GROUP BY', () => {
    const v = first(
      "CREATE TABLE T (A INTEGER, D DATE); INSERT INTO T VALUES (1, DATE '2020-01-05'); INSERT INTO T VALUES (2, DATE '2020-01-20'); SELECT EXTRACT(MONTH FROM D) AS M, COUNT(*) FROM T GROUP BY EXTRACT(MONTH FROM D);",
    );
    expect(v).toBe(1);
  });
  it('MONTHS_BETWEEN wie in Oracle', () => {
    expect(first("SELECT MONTHS_BETWEEN(DATE '2020-03-15', DATE '2020-01-15') FROM DUAL;")).toBe(2);
    expect(first("SELECT MONTHS_BETWEEN(DATE '2020-03-31', DATE '2020-02-29') FROM DUAL;")).toBe(1);
    expect(Number(first("SELECT MONTHS_BETWEEN(DATE '2020-02-01', DATE '2020-01-16') FROM DUAL;"))).toBeCloseTo(16 / 31, 6);
  });
  it('Alter in Jahren mit SYSDATE und FLOOR', () => {
    const age = Number(first("SELECT FLOOR(MONTHS_BETWEEN(SYSDATE, DATE '1990-01-01') / 12) FROM DUAL;"));
    expect(age).toBe(new Date().getFullYear() - 1990 - (new Date() < new Date(new Date().getFullYear(), 0, 1) ? 1 : 0));
  });
  it('Division ist wie in Oracle eine Dezimaldivision', () => {
    expect(first('SELECT 7 / 2 FROM DUAL;')).toBe(3.5);
    expect(first('SELECT 10 + 9 / 3 FROM DUAL;')).toBe(13);
    expect(first('SELECT 50 / 4 / 5 FROM DUAL;')).toBe(2.5);
    expect(first("SELECT 47000 / 12 FROM DUAL;")).toBeCloseTo(3916.6667, 3);
  });
  it('LENGTH, Konkatenation, SUBSTR, NVL', () => {
    expect(first("SELECT LENGTH('Anna') FROM DUAL;")).toBe(4);
    expect(first("SELECT 'A' || 'b' FROM DUAL;")).toBe('Ab');
    expect(first("SELECT SUBSTR('Datenbank', 1, 5) FROM DUAL;")).toBe('Daten');
    expect(first('SELECT NVL(NULL, 0) FROM DUAL;')).toBe(0);
  });
});
