// Weitere Lese-Aufgaben fuer MCT 2: DML, Transaktionen (COMMIT/ROLLBACK) und SELECT (Skripte 07 bis 09).
// Wie bei mctSql.ts fuehrt der Test jede Aussage in der Datenbank aus.

import type { DdlReading } from './mctDdl';

export const mct2Readings: DdlReading[] = [
  {
    id: 'konto-transaktion',
    code: `CREATE TABLE Konto (
  Nr INTEGER PRIMARY KEY,
  Stand NUMBER(8,2) NOT NULL CHECK (Stand >= 0)
);

INSERT INTO Konto VALUES (1, 500);
INSERT INTO Konto VALUES (2, 100);
COMMIT;`,
    statements: [
      {
        text: "Nach UPDATE Konto SET Stand = Stand - 200 WHERE Nr = 1; ROLLBACK; liefert SELECT Stand FROM Konto WHERE Nr = 1; den Wert 500.",
        claim: "value",
        value: "500",
        truth: true,
        probe: "UPDATE Konto SET Stand = Stand - 200 WHERE Nr = 1; ROLLBACK;\nSELECT Stand FROM Konto WHERE Nr = 1;",
        why: "ROLLBACK verwirft alle Änderungen seit dem letzten COMMIT.",
      },
      {
        text: "Nach UPDATE Konto SET Stand = Stand + 200 WHERE Nr = 2; COMMIT; ROLLBACK; liefert SELECT Stand FROM Konto WHERE Nr = 2; den Wert 300.",
        claim: "value",
        value: "300",
        truth: true,
        probe: "UPDATE Konto SET Stand = Stand + 200 WHERE Nr = 2; COMMIT; ROLLBACK;\nSELECT Stand FROM Konto WHERE Nr = 2;",
        why: "COMMIT macht die Änderung dauerhaft. Das spätere ROLLBACK hat nichts mehr zu verwerfen.",
      },
      {
        text: "Nach INSERT INTO Konto VALUES (3, 50); ROLLBACK; liefert SELECT COUNT(*) FROM Konto; den Wert 3.",
        claim: "value",
        value: "3",
        truth: false,
        probe: "INSERT INTO Konto VALUES (3, 50); ROLLBACK;\nSELECT COUNT(*) FROM Konto;",
        why: "Das INSERT wurde nicht bestätigt und durch ROLLBACK verworfen. Es bleiben zwei Konten.",
      },
      {
        text: "UPDATE Konto SET Stand = Stand - 200 WHERE Nr = 2; läuft fehlerfrei.",
        claim: "ok",
        truth: false,
        probe: "UPDATE Konto SET Stand = Stand - 200 WHERE Nr = 2;",
        why: "100 - 200 wäre negativ und verletzt CHECK (Stand >= 0). Die Änderung wird abgelehnt.",
      },
    ],
  },
  {
    id: 'lager-rollback',
    code: `CREATE TABLE Lager (
  Teil VARCHAR2(10) PRIMARY KEY,
  Menge INTEGER NOT NULL
);

INSERT INTO Lager VALUES ('Schraube', 100);
INSERT INTO Lager VALUES ('Mutter', 80);
COMMIT;

DELETE FROM Lager WHERE Teil = 'Mutter';
UPDATE Lager SET Menge = 60 WHERE Teil = 'Schraube';`,
    statements: [
      {
        text: "Nach ROLLBACK; liefert SELECT COUNT(*) FROM Lager; den Wert 2.",
        claim: "value",
        value: "2",
        truth: true,
        probe: "ROLLBACK;\nSELECT COUNT(*) FROM Lager;",
        why: "DELETE war noch nicht bestätigt. ROLLBACK stellt die Zeile wieder her.",
      },
      {
        text: "Nach ROLLBACK; liefert SELECT Menge FROM Lager WHERE Teil = 'Schraube'; den Wert 60.",
        claim: "value",
        value: "60",
        truth: false,
        probe: "ROLLBACK;\nSELECT Menge FROM Lager WHERE Teil = 'Schraube';",
        why: "Das UPDATE gehört zur offenen Transaktion und wird mit zurückgerollt. Der Wert ist wieder 100.",
      },
      {
        text: "Nach COMMIT; ROLLBACK; liefert SELECT COUNT(*) FROM Lager; den Wert 1.",
        claim: "value",
        value: "1",
        truth: true,
        probe: "COMMIT; ROLLBACK;\nSELECT COUNT(*) FROM Lager;",
        why: "Nach dem COMMIT ist das Löschen dauerhaft.",
      },
      {
        text: "SELECT SUM(Menge) FROM Lager; liefert 60.",
        claim: "value",
        value: "60",
        truth: true,
        probe: "SELECT SUM(Menge) FROM Lager;",
        why: "Die eigene Sitzung sieht ihre noch nicht bestätigten Änderungen: Es bleibt nur die Schraube mit 60.",
      },
    ],
  },
  {
    id: 'kunde-oder-und',
    code: `CREATE TABLE Kunde (
  K_ID INTEGER PRIMARY KEY,
  Name VARCHAR2(10) NOT NULL,
  Ort VARCHAR2(12) NOT NULL,
  Umsatz INTEGER NOT NULL
);

INSERT INTO Kunde VALUES (1, 'Albers', 'Köln', 100);
INSERT INTO Kunde VALUES (2, 'Brandt', 'Bonn', 900);
INSERT INTO Kunde VALUES (3, 'Celik', 'Köln', 700);
INSERT INTO Kunde VALUES (4, 'Demir', 'Siegen', 300);`,
    statements: [
      {
        text: "SELECT COUNT(*) FROM Kunde WHERE Ort = 'Köln' OR Ort = 'Bonn' AND Umsatz > 500; liefert 3.",
        claim: "value",
        value: "3",
        truth: true,
        probe: "SELECT COUNT(*) FROM Kunde WHERE Ort = 'Köln' OR Ort = 'Bonn' AND Umsatz > 500;",
        why: "AND bindet stärker als OR: alle Kölner (2) plus Bonner mit Umsatz über 500 (1).",
      },
      {
        text: "SELECT COUNT(*) FROM Kunde WHERE (Ort = 'Köln' OR Ort = 'Bonn') AND Umsatz > 500; liefert 3.",
        claim: "value",
        value: "3",
        truth: false,
        probe: "SELECT COUNT(*) FROM Kunde WHERE (Ort = 'Köln' OR Ort = 'Bonn') AND Umsatz > 500;",
        why: "Mit Klammern gilt die Umsatzbedingung für beide Orte: nur Brandt und Celik, also 2.",
      },
      {
        text: "SELECT COUNT(*) FROM Kunde WHERE Umsatz BETWEEN 300 AND 700; liefert 2.",
        claim: "value",
        value: "2",
        truth: true,
        probe: "SELECT COUNT(*) FROM Kunde WHERE Umsatz BETWEEN 300 AND 700;",
        why: "BETWEEN schließt beide Grenzen ein: 700 und 300 zählen mit.",
      },
      {
        text: "SELECT COUNT(*) FROM Kunde WHERE Name LIKE '%r%'; liefert 4.",
        claim: "value",
        value: "4",
        truth: false,
        probe: "SELECT COUNT(*) FROM Kunde WHERE Name LIKE '%r%';",
        why: "Ein r enthalten Albers, Brandt und Demir, also 3 Namen. Celik hat keines.",
      },
    ],
  },
  {
    id: 'note-aggregat',
    code: `CREATE TABLE Klausur (
  Matrikel INTEGER,
  Fach VARCHAR2(10) NOT NULL,
  Punkte INTEGER
);

INSERT INTO Klausur VALUES (1, 'DBS', 40);
INSERT INTO Klausur VALUES (2, 'DBS', 60);
INSERT INTO Klausur VALUES (3, 'DBS', NULL);
INSERT INTO Klausur VALUES (1, 'Mathe', 30);
INSERT INTO Klausur VALUES (2, 'Mathe', 50);`,
    statements: [
      {
        text: "SELECT AVG(Punkte) FROM Klausur WHERE Fach = 'DBS'; liefert 50.",
        claim: "value",
        value: "50",
        truth: true,
        probe: "SELECT AVG(Punkte) FROM Klausur WHERE Fach = 'DBS';",
        why: "AVG ignoriert NULL: (40 + 60) / 2 = 50.",
      },
      {
        text: "SELECT COUNT(*) - COUNT(Punkte) FROM Klausur; liefert 0.",
        claim: "value",
        value: "0",
        truth: false,
        probe: "SELECT COUNT(*) - COUNT(Punkte) FROM Klausur;",
        why: "COUNT(*) zählt 5 Zeilen, COUNT(Punkte) nur 4 Werte. Die Differenz ist 1.",
      },
      {
        text: "SELECT MIN(Punkte) FROM Klausur; liefert 30.",
        claim: "value",
        value: "30",
        truth: true,
        probe: "SELECT MIN(Punkte) FROM Klausur;",
        why: "MIN ignoriert NULL und liefert den kleinsten Wert 30.",
      },
      {
        text: "SELECT Fach FROM Klausur GROUP BY Fach HAVING COUNT(*) > 2; liefert DBS.",
        claim: "value",
        value: "DBS",
        truth: true,
        probe: "SELECT Fach FROM Klausur GROUP BY Fach HAVING COUNT(*) > 2;",
        why: "DBS hat drei Zeilen, Mathe nur zwei.",
      },
    ],
  },
  {
    id: 'buch-zeichen',
    code: `CREATE TABLE Buch (
  ISBN INTEGER PRIMARY KEY,
  Titel VARCHAR2(20) NOT NULL,
  Autor VARCHAR2(10) NOT NULL,
  Jahr INTEGER NOT NULL
);

INSERT INTO Buch VALUES (1, 'Datenbanken', 'Kemper', 2015);
INSERT INTO Buch VALUES (2, 'Algorithmen', 'Ottmann', 2017);
INSERT INTO Buch VALUES (3, 'Netze', 'Kurose', 2021);`,
    statements: [
      {
        text: "SELECT Titel FROM Buch ORDER BY Jahr DESC; liefert Netze.",
        claim: "value",
        value: "Netze",
        truth: true,
        probe: "SELECT Titel FROM Buch ORDER BY Jahr DESC;",
        why: "DESC sortiert absteigend, das neueste Buch steht oben.",
      },
      {
        text: "SELECT UPPER(Autor) FROM Buch WHERE ISBN = 1; liefert KEMPER.",
        claim: "value",
        value: "KEMPER",
        truth: true,
        probe: "SELECT UPPER(Autor) FROM Buch WHERE ISBN = 1;",
        why: "UPPER wandelt in Großbuchstaben um.",
      },
      {
        text: "SELECT LENGTH(Titel) FROM Buch WHERE ISBN = 3; liefert 6.",
        claim: "value",
        value: "6",
        truth: false,
        probe: "SELECT LENGTH(Titel) FROM Buch WHERE ISBN = 3;",
        why: "„Netze“ hat 5 Zeichen.",
      },
      {
        text: "SELECT Autor || '-' || Jahr FROM Buch WHERE ISBN = 2; liefert Ottmann-2017.",
        claim: "value",
        value: "Ottmann-2017",
        truth: true,
        probe: "SELECT Autor || '-' || Jahr FROM Buch WHERE ISBN = 2;",
        why: "|| verkettet Zeichenketten und Werte.",
      },
    ],
  },
  {
    id: 'gehalt-update',
    code: `CREATE TABLE Personal (
  PNR INTEGER PRIMARY KEY,
  Abteilung VARCHAR2(5) NOT NULL,
  Gehalt INTEGER NOT NULL
);

INSERT INTO Personal VALUES (1, 'IT', 3000);
INSERT INTO Personal VALUES (2, 'IT', 4000);
INSERT INTO Personal VALUES (3, 'HR', 3500);

UPDATE Personal SET Gehalt = Gehalt + 500 WHERE Abteilung = 'IT';`,
    statements: [
      {
        text: "SELECT SUM(Gehalt) FROM Personal; liefert 11500.",
        claim: "value",
        value: "11500",
        truth: true,
        probe: "SELECT SUM(Gehalt) FROM Personal;",
        why: "3500 + 4500 + 3500 = 11500.",
      },
      {
        text: "SELECT COUNT(*) FROM Personal WHERE Gehalt > 3500; liefert 2.",
        claim: "value",
        value: "2",
        truth: false,
        probe: "SELECT COUNT(*) FROM Personal WHERE Gehalt > 3500;",
        why: "Nur PNR 2 mit 4500 liegt über 3500. 3500 selbst zählt bei > nicht.",
      },
      {
        text: "Nach DELETE FROM Personal WHERE Abteilung = 'IT'; liefert SELECT COUNT(*) FROM Personal; den Wert 1.",
        claim: "value",
        value: "1",
        truth: true,
        probe: "DELETE FROM Personal WHERE Abteilung = 'IT';\nSELECT COUNT(*) FROM Personal;",
        why: "DELETE entfernt beide IT-Zeilen.",
      },
      {
        text: "UPDATE Personal SET PNR = 1 WHERE PNR = 2; läuft fehlerfrei.",
        claim: "ok",
        truth: false,
        probe: "UPDATE Personal SET PNR = 1 WHERE PNR = 2;",
        why: "PNR ist Primärschlüssel. Den Wert 1 gibt es schon.",
      },
    ],
  },
  {
    id: 'kurs-unterabfrage',
    code: `CREATE TABLE Kurs (
  Kurs_ID INTEGER PRIMARY KEY,
  Titel VARCHAR2(10) NOT NULL,
  Plaetze INTEGER NOT NULL
);

CREATE TABLE Anmeldung (
  Kurs_ID INTEGER NOT NULL REFERENCES Kurs (Kurs_ID),
  Name VARCHAR2(10) NOT NULL,
  PRIMARY KEY (Kurs_ID, Name)
);

INSERT INTO Kurs VALUES (1, 'SQL', 20);
INSERT INTO Kurs VALUES (2, 'Java', 30);
INSERT INTO Kurs VALUES (3, 'UML', 10);
INSERT INTO Anmeldung VALUES (1, 'Ada');
INSERT INTO Anmeldung VALUES (1, 'Ben');
INSERT INTO Anmeldung VALUES (2, 'Ada');`,
    statements: [
      {
        text: "SELECT Titel FROM Kurs WHERE Kurs_ID NOT IN (SELECT Kurs_ID FROM Anmeldung); liefert UML.",
        claim: "value",
        value: "UML",
        truth: true,
        probe: "SELECT Titel FROM Kurs WHERE Kurs_ID NOT IN (SELECT Kurs_ID FROM Anmeldung);",
        why: "Nur für UML gibt es keine Anmeldung.",
      },
      {
        text: "SELECT COUNT(DISTINCT Name) FROM Anmeldung; liefert 3.",
        claim: "value",
        value: "3",
        truth: false,
        probe: "SELECT COUNT(DISTINCT Name) FROM Anmeldung;",
        why: "Es gibt nur die zwei verschiedenen Namen Ada und Ben.",
      },
      {
        text: "SELECT Titel FROM Kurs WHERE Plaetze > (SELECT AVG(Plaetze) FROM Kurs); liefert Java.",
        claim: "value",
        value: "Java",
        truth: true,
        probe: "SELECT Titel FROM Kurs WHERE Plaetze > (SELECT AVG(Plaetze) FROM Kurs);",
        why: "Der Durchschnitt ist 20. Nur Java mit 30 liegt darüber.",
      },
      {
        text: "INSERT INTO Anmeldung VALUES (1, 'Ada'); läuft fehlerfrei.",
        claim: "ok",
        truth: false,
        probe: "INSERT INTO Anmeldung VALUES (1, 'Ada');",
        why: "Die Kombination (1, Ada) ist als Primärschlüssel schon vorhanden.",
      },
    ],
  },
  {
    id: 'messwert-rechnen',
    code: `CREATE TABLE Messung (
  M_ID INTEGER PRIMARY KEY,
  Wert INTEGER,
  Faktor INTEGER NOT NULL
);

INSERT INTO Messung VALUES (1, 10, 4);
INSERT INTO Messung VALUES (2, NULL, 4);
INSERT INTO Messung VALUES (3, 7, 2);`,
    statements: [
      {
        text: "SELECT Wert / Faktor FROM Messung WHERE M_ID = 1; liefert 2.5.",
        claim: "value",
        value: "2.5",
        truth: true,
        probe: "SELECT Wert / Faktor FROM Messung WHERE M_ID = 1;",
        why: "Oracle rechnet mit Nachkommastellen: 10 / 4 = 2.5.",
      },
      {
        text: "SELECT COUNT(*) FROM Messung WHERE Wert * Faktor > 0; liefert 3.",
        claim: "value",
        value: "3",
        truth: false,
        probe: "SELECT COUNT(*) FROM Messung WHERE Wert * Faktor > 0;",
        why: "NULL * 4 ist NULL, der Vergleich ist UNKNOWN. Nur zwei Zeilen erfüllen die Bedingung.",
      },
      {
        text: "SELECT SUM(NVL(Wert, 1)) FROM Messung; liefert 18.",
        claim: "value",
        value: "18",
        truth: true,
        probe: "SELECT SUM(NVL(Wert, 1)) FROM Messung;",
        why: "10 + 1 (Ersatz für NULL) + 7 = 18.",
      },
      {
        text: "SELECT COUNT(*) FROM Messung WHERE Wert <> 10; liefert 1.",
        claim: "value",
        value: "1",
        truth: true,
        probe: "SELECT COUNT(*) FROM Messung WHERE Wert <> 10;",
        why: "Die Zeile mit NULL fällt auch beim Ungleich-Vergleich heraus.",
      },
    ],
  },
];
