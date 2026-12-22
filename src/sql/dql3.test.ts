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

const SETUP =
  "CREATE TABLE K (Vorname VARCHAR2(20), Nachname VARCHAR2(20)); CREATE TABLE L (Vorname VARCHAR2(20), Nachname VARCHAR2(20)); CREATE TABLE A (ID NUMBER, G NUMBER, M NUMBER);" +
  "INSERT INTO K VALUES ('Ralf','Lufter'); INSERT INTO K VALUES ('Jens','Lufter');" +
  "INSERT INTO L VALUES ('Jens','Lufter'); INSERT INTO L VALUES ('Jan','Nowitzky'); INSERT INTO L VALUES ('Christoph','Gollmick');" +
  "INSERT INTO A VALUES (1, 100, 1); INSERT INTO A VALUES (2, 200, 1); INSERT INTO A VALUES (3, 300, 2); INSERT INTO A VALUES (4, NULL, 2);";
const run = (sql: string) => {
  const s = new Session(SQL, '');
  const res = s.run(SETUP + sql);
  s.close();
  const last = res[res.length - 1];
  return last;
};
const n = (sql: string) => {
  const r = run(sql);
  expect(r.ok, r.message).toBe(true);
  return r.rows?.length;
};

describe('Mengenoperatoren und Unterabfragen wie in Skript 11', () => {
  it('UNION, UNION ALL, INTERSECT, MINUS', () => {
    expect(n('SELECT * FROM K UNION SELECT * FROM L;')).toBe(4);
    expect(n('SELECT * FROM K UNION ALL SELECT * FROM L;')).toBe(5);
    expect(n('SELECT * FROM K INTERSECT SELECT * FROM L;')).toBe(1);
    expect(n('SELECT * FROM K MINUS SELECT * FROM L;')).toBe(1);
  });
  it('Mengenoperation mit Alias und Sortierung', () => {
    const r = run("SELECT Nachname AS Name, 'K' AS Rolle FROM K UNION SELECT Nachname, 'L' FROM L ORDER BY Name;");
    expect(r.ok, r.message).toBe(true);
    expect(r.rows?.length).toBe(4);
  });
  it('ANY, ALL, IN, NOT IN mit NULL', () => {
    expect(n('SELECT ID FROM A WHERE G > ANY (SELECT G FROM A WHERE M = 1);')).toBe(2);
    expect(n('SELECT ID FROM A WHERE G >= ALL (SELECT G FROM A WHERE M = 1);')).toBe(2);
    expect(n('SELECT ID FROM A WHERE G = ANY (SELECT G FROM A WHERE M = 1);')).toBe(2);
    expect(n('SELECT ID FROM A WHERE ID NOT IN (SELECT G FROM A);')).toBe(0);
  });
  it('EXISTS und korrelierte Unterabfragen', () => {
    expect(n('SELECT * FROM A a WHERE EXISTS (SELECT * FROM A b WHERE b.M = a.M AND b.ID <> a.ID);')).toBe(4);
    expect(n('SELECT * FROM A a WHERE NOT EXISTS (SELECT * FROM A b WHERE b.G > a.G);')).toBe(2);
    expect(n('SELECT * FROM A a WHERE G > (SELECT AVG(G) FROM A b WHERE b.M = a.M);')).toBe(1);
  });
  it('Skalare Unterabfrage mit mehreren Zeilen ist ein Fehler', () => {
    expect(run('SELECT * FROM A WHERE G = (SELECT G FROM A);').ok).toBe(false);
  });
  it('Mengenoperation mit ungleicher Spaltenzahl ist ein Fehler', () => {
    expect(run('SELECT Vorname FROM K UNION SELECT * FROM L;').ok).toBe(false);
  });
});
