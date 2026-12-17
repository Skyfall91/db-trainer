// Szenario "Abgaben": Studierende reichen Aufgaben von Kursen ein (8. Übungsblatt, Aufgabe 2).
// Kleinschreibung der Spalten wie im Übungsskript. Alle Personen sind erfunden.

export const ABGABEN_SCHEMA = `
CREATE TABLE Studierende (
  student_id     INT PRIMARY KEY,
  vorname        VARCHAR(50) NOT NULL,
  nachname       VARCHAR(50) NOT NULL,
  email          VARCHAR(100) NOT NULL UNIQUE,
  matrikelnummer VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE Kurse (
  kurs_id   INT PRIMARY KEY,
  kurs_name VARCHAR(100) NOT NULL,
  dozent    VARCHAR(100) NOT NULL
);

CREATE TABLE Aufgaben (
  aufgabe_id           INT PRIMARY KEY,
  kurs_id              INT NOT NULL,
  aufgabe_titel        VARCHAR(255) NOT NULL,
  aufgabe_beschreibung VARCHAR(255),
  abgabedatum          DATE,
  FOREIGN KEY (kurs_id) REFERENCES Kurse (kurs_id)
);

CREATE TABLE Einreichungen (
  aufgabe_id              INT NOT NULL,
  student_id              INT NOT NULL,
  einreichung_zeitstempel TIMESTAMP NOT NULL,
  PRIMARY KEY (aufgabe_id, student_id),
  FOREIGN KEY (aufgabe_id) REFERENCES Aufgaben (aufgabe_id),
  FOREIGN KEY (student_id) REFERENCES Studierende (student_id)
);`;

export const ABGABEN_TABLES = ['Studierende', 'Kurse', 'Aufgaben', 'Einreichungen'];
export const ABGABEN_RELATIONS = [
  'Studierende (student_id, vorname, nachname, email, matrikelnummer)',
  'Kurse (kurs_id, kurs_name, dozent)',
  'Aufgaben (aufgabe_id, kurs_id <fk>, aufgabe_titel, aufgabe_beschreibung, abgabedatum)',
  'Einreichungen (aufgabe_id <fk>, student_id <fk>, einreichung_zeitstempel)',
];

export const ABGABEN_A = `
INSERT INTO Studierende VALUES (1, 'Max', 'Mustermann', 'max.mustermann@email.de', '123456');
INSERT INTO Studierende VALUES (2, 'Anna', 'Schmidt', 'anna.schmidt@email.de', '123457');
INSERT INTO Studierende VALUES (3, 'Peter', 'Martin', 'peter.martin@email.de', '123458');
INSERT INTO Studierende VALUES (4, 'Johann', 'Schaible', 'johann.schaible@email.de', '922358');
INSERT INTO Kurse VALUES (1, 'Datenbanken', 'Dr. Hans Meyer');
INSERT INTO Kurse VALUES (2, 'Algorithmen und Datenstrukturen', 'Prof. Dr. Anna Fischer');
INSERT INTO Kurse VALUES (3, 'Software Engineering', 'Dr. Martin Müller');
INSERT INTO Kurse VALUES (4, 'Künstliche Intelligenz', 'Prof. Dr. Julia Becker');
INSERT INTO Kurse VALUES (5, 'Webentwicklung', 'Dr. Klaus Schulz');
INSERT INTO Aufgaben VALUES (1, 1, 'Datenbankentwurf', 'Erstelle ein ER-Diagramm.', DATE '2026-12-20');
INSERT INTO Aufgaben VALUES (2, 2, 'Sortieralgorithmus', 'Implementiere Sortieralgorithmen.', DATE '2026-12-22');
INSERT INTO Aufgaben VALUES (3, 3, 'Projektplanung', 'Erstelle einen Projektplan.', DATE '2026-12-25');
INSERT INTO Aufgaben VALUES (4, 4, 'Neural Network Training', 'Trainiere ein neuronales Netz.', DATE '2026-12-28');
INSERT INTO Aufgaben VALUES (5, 1, 'Datenbankentwurf 2', 'Erstelle ein Relationenmodell.', DATE '2026-12-30');
INSERT INTO Einreichungen VALUES (1, 1, TIMESTAMP '2024-12-19 15:30:00');
INSERT INTO Einreichungen VALUES (2, 2, TIMESTAMP '2024-12-21 16:00:00');
INSERT INTO Einreichungen VALUES (3, 3, TIMESTAMP '2024-12-23 14:45:00');
INSERT INTO Einreichungen VALUES (4, 2, TIMESTAMP '2024-12-27 13:00:00');
INSERT INTO Einreichungen VALUES (5, 1, TIMESTAMP '2024-12-29 17:15:00');
`;

export const ABGABEN_B = `
INSERT INTO Studierende VALUES (1, 'Lena', 'Maurer', 'lena.maurer@email.de', '200001');
INSERT INTO Studierende VALUES (2, 'Tim', 'Brandt', 'tim.brandt@email.de', '200002');
INSERT INTO Studierende VALUES (3, 'Sara', 'Mayr', 'sara.mayr@email.de', '200003');
INSERT INTO Studierende VALUES (4, 'Karim', 'Yilmaz', 'karim.yilmaz@email.de', '200004');
INSERT INTO Studierende VALUES (5, 'Jule', 'Nowak', 'jule.nowak@email.de', '200005');
INSERT INTO Kurse VALUES (1, 'Datenbanken', 'Dr. Hans Meyer');
INSERT INTO Kurse VALUES (2, 'Betriebssysteme', 'Prof. Dr. Eva Lang');
INSERT INTO Kurse VALUES (3, 'Netzwerke', 'Dr. Martin Müller');
INSERT INTO Kurse VALUES (4, 'Statistik', 'Dr. Ina Roth');
INSERT INTO Aufgaben VALUES (1, 1, 'Datenbankentwurf', 'Erstelle ein ER-Diagramm.', DATE '2027-01-08');
INSERT INTO Aufgaben VALUES (2, 2, 'Scheduling', 'Vergleiche Verfahren.', DATE '2026-12-18');
INSERT INTO Aufgaben VALUES (3, 3, 'Routing', 'Berechne Routen.', DATE '2027-01-15');
INSERT INTO Aufgaben VALUES (4, 1, 'Normalisierung', 'Normalisiere eine Tabelle.', DATE '2027-01-22');
INSERT INTO Aufgaben VALUES (5, 1, 'Datenbankentwurf 2', 'Erstelle ein Relationenmodell.', DATE '2027-02-05');
INSERT INTO Einreichungen VALUES (1, 1, TIMESTAMP '2024-12-22 10:00:00');
INSERT INTO Einreichungen VALUES (1, 2, TIMESTAMP '2024-12-23 13:30:00');
INSERT INTO Einreichungen VALUES (2, 2, TIMESTAMP '2024-12-24 09:15:00');
INSERT INTO Einreichungen VALUES (3, 3, TIMESTAMP '2024-12-23 18:45:00');
INSERT INTO Einreichungen VALUES (4, 2, TIMESTAMP '2024-12-30 12:00:01');
INSERT INTO Einreichungen VALUES (3, 1, TIMESTAMP '2024-12-23 11:59:59');
INSERT INTO Einreichungen VALUES (4, 3, TIMESTAMP '2025-01-02 08:00:00');
`;
