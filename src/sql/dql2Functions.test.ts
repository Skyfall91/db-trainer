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

const rows = (script: string) => {
  const s = new Session(SQL, '');
  const res = s.run(script);
  s.close();
  const last = res[res.length - 1];
  expect(last.ok, last.message).toBe(true);
  return last.rows ?? [];
};
const first = (script: string) => rows(script)[0]?.[0];

describe('Datum und Zeit wie in Skript 10', () => {
  it('TO_TIMESTAMP, TIMESTAMP-Literal und Vergleich', () => {
    const v = first(
      "CREATE TABLE E (Z TIMESTAMP); INSERT INTO E VALUES (TO_TIMESTAMP('2024-12-23 14:45:00', 'YYYY-MM-DD HH24:MI:SS')); INSERT INTO E VALUES (TO_TIMESTAMP('2024-12-23 09:00:00', 'YYYY-MM-DD HH24:MI:SS')); SELECT COUNT(*) FROM E WHERE Z > TO_TIMESTAMP('2024-12-23 12:00:00', 'YYYY-MM-DD HH24:MI:SS');",
    );
    expect(v).toBe(1);
    expect(first("CREATE TABLE E (Z TIMESTAMP); INSERT INTO E VALUES (TIMESTAMP '2024-12-23 14:45:00'); SELECT COUNT(*) FROM E WHERE Z > TIMESTAMP '2024-12-23 12:00:00';")).toBe(1);
  });
  it('EXTRACT für Stunde und Minute, TO_CHAR mit Uhrzeit', () => {
    const t = "CREATE TABLE E (Z TIMESTAMP); INSERT INTO E VALUES (TO_TIMESTAMP('2024-12-23 14:45:09', 'YYYY-MM-DD HH24:MI:SS'));";
    expect(first(`${t} SELECT EXTRACT(HOUR FROM Z) FROM E;`)).toBe(14);
    expect(first(`${t} SELECT EXTRACT(MINUTE FROM Z) FROM E;`)).toBe(45);
    expect(first(`${t} SELECT TO_CHAR(Z, 'HH24:MI') FROM E;`)).toBe('14:45');
    expect(first(`${t} SELECT TO_CHAR(Z, 'DD.MM.YYYY') FROM E;`)).toBe('23.12.2024');
  });
  it('TO_DATE nur mit Jahr (Beispiel aus den Folien)', () => {
    const t =
      "CREATE TABLE C (N VARCHAR2(10), H DATE); INSERT INTO C VALUES ('Ramesh', DATE '2002-01-17'); INSERT INTO C VALUES ('Khilan', DATE '2015-04-11'); INSERT INTO C VALUES ('Komal', DATE '2022-09-17');";
    expect(first(`${t} SELECT COUNT(*) FROM C WHERE H BETWEEN TO_DATE('2000', 'YYYY') AND TO_DATE('2020', 'YYYY');`)).toBe(2);
    expect(first(`${t} SELECT N FROM C WHERE TO_CHAR(H, 'MM') = '01';`)).toBe('Ramesh');
  });
  it('Differenz in Tagen mit SYSDATE und TRUNC', () => {
    const d = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    const t = (x: string) => `CREATE TABLE A (T VARCHAR2(5), D DATE); INSERT INTO A VALUES ('x', DATE '${x}');`;
    expect(first(`${t(d(10))} SELECT TRUNC(D - SYSDATE) FROM A;`)).toBe(10);
    expect(first(`${t(d(-4))} SELECT TRUNC(SYSDATE - D) FROM A;`)).toBe(4);
    expect(first(`${t(d(0))} SELECT COUNT(*) FROM A WHERE D > SYSDATE - 1;`)).toBe(1);
  });
});

describe('Joins wie in Skript 10', () => {
  const setup = `
    CREATE TABLE Studiengang (Kuerzel VARCHAR2(3) PRIMARY KEY, Bez VARCHAR2(20));
    CREATE TABLE Student (Matrikel INTEGER PRIMARY KEY, Name VARCHAR2(10), StGang VARCHAR2(3) REFERENCES Studiengang (Kuerzel));
    INSERT INTO Studiengang VALUES ('WI', 'Wirtschaftsinf.'); INSERT INTO Studiengang VALUES ('MI', 'Medieninf.'); INSERT INTO Studiengang VALUES ('IM', 'Informatik');
    INSERT INTO Student VALUES (1, 'Meier', 'MI'); INSERT INTO Student VALUES (2, 'Müller', 'WI'); INSERT INTO Student VALUES (3, 'Ohne', NULL);`;
  const n = (q: string) => rows(`${setup} ${q}`).length;
  it('INNER, LEFT, RIGHT und FULL OUTER JOIN', () => {
    expect(n('SELECT * FROM Student s INNER JOIN Studiengang g ON s.StGang = g.Kuerzel;')).toBe(2);
    expect(n('SELECT * FROM Student s LEFT OUTER JOIN Studiengang g ON s.StGang = g.Kuerzel;')).toBe(3);
    expect(n('SELECT * FROM Student s RIGHT OUTER JOIN Studiengang g ON s.StGang = g.Kuerzel;')).toBe(3);
    expect(n('SELECT * FROM Student s FULL OUTER JOIN Studiengang g ON s.StGang = g.Kuerzel;')).toBe(4);
  });
  it('kartesisches Produkt, Join in WHERE und mit Aliasen', () => {
    expect(n('SELECT * FROM Student, Studiengang;')).toBe(9);
    expect(n('SELECT * FROM Student s, Studiengang g WHERE s.StGang = g.Kuerzel;')).toBe(2);
    expect(rows(`${setup} SELECT s.Name AS Student_Name, g.Bez AS Studiengang_Name FROM Student s INNER JOIN Studiengang g ON s.StGang = g.Kuerzel ORDER BY s.Name;`)[0]).toEqual(['Meier', 'Medieninf.']);
  });
  it('mehrdeutige Spalte wird abgelehnt', () => {
    const s = new Session(SQL, setup.replace('Bez VARCHAR2(20)', 'Name VARCHAR2(20)'));
    const res = s.run('SELECT Name FROM Student INNER JOIN Studiengang ON StGang = Kuerzel;');
    s.close();
    expect(res[0].ok).toBe(false);
  });
});
