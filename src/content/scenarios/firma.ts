// Szenario "Firma": eine Tabelle Mitarbeiter wie im 7. Übungsblatt (SELECT-Befehle).
// Gehalt ist das Jahresgehalt, Arbeitszeit die Wochenstunden. Alle Personen sind erfunden.

export const FIRMA_SCHEMA = `
CREATE TABLE Mitarbeiter (
  MitarbeiterID   NUMBER PRIMARY KEY,
  Vorname         VARCHAR2(30) NOT NULL,
  Nachname        VARCHAR2(30) NOT NULL,
  Geburtsdatum    DATE,
  Eintrittsdatum  DATE,
  Abteilung       VARCHAR2(20),
  Gehalt          NUMBER(8,2),
  Arbeitszeit     NUMBER(3)
);`;

export const FIRMA_RELATIONS = ['Mitarbeiter (MitarbeiterID, Vorname, Nachname, Geburtsdatum, Eintrittsdatum, Abteilung, Gehalt, Arbeitszeit)'];

export const FIRMA_A = `
INSERT INTO Mitarbeiter VALUES (1, 'Anna', 'Müller', DATE '1985-05-15', DATE '2010-06-01', 'Marketing', 45000, 40);
INSERT INTO Mitarbeiter VALUES (2, 'Max', 'Schmidt', DATE '1990-08-25', DATE '2015-03-14', 'IT', 55000, 45);
INSERT INTO Mitarbeiter VALUES (3, 'Clara', 'Meier', DATE '1982-12-30', DATE '2012-07-23', 'Finanzen', 60000, 40);
INSERT INTO Mitarbeiter VALUES (4, 'Peter', 'Klein', DATE '1995-02-10', DATE '2020-01-20', 'HR', 40000, 40);
INSERT INTO Mitarbeiter VALUES (5, 'Eva', 'Schneider', DATE '1988-07-05', DATE '2018-09-12', 'Marketing', 47000, 35);
INSERT INTO Mitarbeiter VALUES (6, 'John', 'Doe', DATE '1992-01-17', DATE '2021-02-28', 'IT', 52000, 50);
INSERT INTO Mitarbeiter VALUES (7, 'Lena', 'Fischer', DATE '1993-11-22', DATE '2016-11-01', 'Finanzen', 62000, 40);
`;

export const FIRMA_B = `
INSERT INTO Mitarbeiter VALUES (1, 'Tim', 'Braun', DATE '1991-03-08', DATE '2014-04-01', 'IT', 58000, 40);
INSERT INTO Mitarbeiter VALUES (2, 'Nina', 'Wolf', DATE '1987-09-19', DATE '2011-10-15', 'Vertrieb', 49000, 38);
INSERT INTO Mitarbeiter VALUES (3, 'Omar', 'Hahn', DATE '1996-06-30', DATE '2022-05-02', 'IT', 51000, 45);
INSERT INTO Mitarbeiter VALUES (4, 'Sara', 'Roth', DATE '1984-12-01', DATE '2009-12-01', 'Vertrieb', 63000, 40);
INSERT INTO Mitarbeiter VALUES (5, 'Paul', 'Graf', DATE '1999-04-14', DATE '2023-08-21', 'Einkauf', 38000, 30);
INSERT INTO Mitarbeiter VALUES (6, 'Lisa', 'Vogt', DATE '1980-10-27', DATE '2008-02-11', 'Einkauf', 66000, 40);
INSERT INTO Mitarbeiter VALUES (7, 'Jan', 'Kraus', DATE '1994-01-05', DATE '2019-06-17', 'Vertrieb', 44000, 35);
INSERT INTO Mitarbeiter VALUES (8, 'Mia', 'Lang', DATE '1990-07-23', DATE '2017-03-06', 'IT', 54000, 45);
`;
