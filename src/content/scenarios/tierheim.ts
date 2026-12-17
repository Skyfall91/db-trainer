// Szenario "Tierheim": Mitarbeitende, Adoptierende, Tiere und Adoptionen (8. Übungsblatt, Aufgabe 1).
// Alle Personen und Tiere sind erfunden.

export const TIERHEIM_SCHEMA = `
CREATE TABLE Mitarbeiter (
  MitarbeiterID   NUMBER PRIMARY KEY,
  Vorname         VARCHAR2(30) NOT NULL,
  Nachname        VARCHAR2(30) NOT NULL,
  Gehalt          NUMBER NOT NULL,
  Geschlecht      CHAR(1) NOT NULL,
  Aufgabenbereich VARCHAR2(50) NOT NULL
);

CREATE TABLE Adoptant (
  AdoptantID       NUMBER PRIMARY KEY,
  Vorname          VARCHAR2(30) NOT NULL,
  Nachname         VARCHAR2(30) NOT NULL,
  LieblingsTierArt VARCHAR2(20) NOT NULL,
  Alter_in_Jahren  NUMBER NOT NULL
);

CREATE TABLE Tier (
  TierID       NUMBER PRIMARY KEY,
  Name         VARCHAR2(30) NOT NULL,
  Geburtsdatum DATE NULL
);

CREATE TABLE adoptiert (
  AdoptantID    NUMBER NOT NULL REFERENCES Adoptant (AdoptantID),
  TierID        NUMBER NOT NULL REFERENCES Tier (TierID),
  Datum         DATE NOT NULL,
  MitarbeiterID NUMBER NOT NULL REFERENCES Mitarbeiter (MitarbeiterID),
  PRIMARY KEY (AdoptantID, TierID)
);`;

export const TIERHEIM_TABLES = ['Mitarbeiter', 'Adoptant', 'Tier', 'adoptiert'];
export const TIERHEIM_RELATIONS = [
  'Mitarbeiter (MitarbeiterID, Vorname, Nachname, Gehalt, Geschlecht, Aufgabenbereich)',
  'Adoptant (AdoptantID, Vorname, Nachname, LieblingsTierArt, Alter_in_Jahren)',
  'Tier (TierID, Name, Geburtsdatum)',
  'adoptiert (AdoptantID <fk>, TierID <fk>, Datum, MitarbeiterID <fk>)',
];

export const TIERHEIM_A = `
INSERT INTO Mitarbeiter VALUES (1, 'Max', 'Mustermann', 47000, 'M', 'Verwaltung');
INSERT INTO Mitarbeiter VALUES (2, 'Anna', 'Schmidt', 57000, 'W', 'Geschäftsleitung');
INSERT INTO Mitarbeiter VALUES (3, 'Michael', 'Miller', 52000, 'D', 'Marketing');
INSERT INTO Mitarbeiter VALUES (4, 'Julia', 'Mayer', 48000, 'W', 'Tierpflege');
INSERT INTO Mitarbeiter VALUES (5, 'Felix', 'Schulz', 49000, 'M', 'Verwaltung');
INSERT INTO Mitarbeiter VALUES (6, 'Sophie', 'Wagner', 55000, 'W', 'Tierpflege');
INSERT INTO Mitarbeiter VALUES (7, 'David', 'Becker', 51000, 'M', 'Marketing');
INSERT INTO Mitarbeiter VALUES (8, 'Laura', 'Koch', 50000, 'D', 'Tierpflege');
INSERT INTO Mitarbeiter VALUES (9, 'Simon', 'Hoffmann', 53000, 'M', 'Verwaltung');
INSERT INTO Mitarbeiter VALUES (10, 'Lisa', 'Schneider', 56000, 'W', 'Tierpflege');
INSERT INTO Adoptant VALUES (1, 'Laura', 'Müller', 'Hund', 30);
INSERT INTO Adoptant VALUES (2, 'David', 'Wagner', 'Katze', 25);
INSERT INTO Adoptant VALUES (3, 'Sophie', 'Schulz', 'Vogel', 40);
INSERT INTO Adoptant VALUES (4, 'Felix', 'Becker', 'Hamster', 22);
INSERT INTO Adoptant VALUES (5, 'Emma', 'Hoffmann', 'Kaninchen', 28);
INSERT INTO Adoptant VALUES (6, 'Simon', 'Schneider', 'Hund', 35);
INSERT INTO Adoptant VALUES (7, 'Julia', 'Koch', 'Schildkröte', 45);
INSERT INTO Adoptant VALUES (8, 'Max', 'Mayer', 'Katze', 32);
INSERT INTO Adoptant VALUES (9, 'Lisa', 'Schmidt', 'Fisch', 20);
INSERT INTO Adoptant VALUES (10, 'Michael', 'Hoffmann', 'Papagei', 50);
INSERT INTO Tier VALUES (1, 'Buddy', DATE '2018-05-15');
INSERT INTO Tier VALUES (2, 'Mia', DATE '2017-08-20');
INSERT INTO Tier VALUES (3, 'Charlie', DATE '2019-02-10');
INSERT INTO Tier VALUES (4, 'Luna', DATE '2016-12-05');
INSERT INTO Tier VALUES (5, 'Rocky', DATE '2020-03-25');
INSERT INTO Tier VALUES (6, 'Mia', DATE '2018-07-18');
INSERT INTO Tier VALUES (7, 'Simba', DATE '2017-11-30');
INSERT INTO Tier VALUES (8, 'Oscar', DATE '2020-01-08');
INSERT INTO Tier VALUES (9, 'Charlie', DATE '2018-09-12');
INSERT INTO Tier VALUES (10, 'Maxi', DATE '2019-06-08');
INSERT INTO adoptiert VALUES (1, 5, DATE '2022-01-10', 2);
INSERT INTO adoptiert VALUES (1, 4, DATE '2022-03-05', 1);
INSERT INTO adoptiert VALUES (3, 3, DATE '2022-02-20', 3);
INSERT INTO adoptiert VALUES (4, 6, DATE '2021-08-15', 4);
INSERT INTO adoptiert VALUES (7, 8, DATE '2022-05-03', 5);
INSERT INTO adoptiert VALUES (7, 10, DATE '2021-12-01', 6);
INSERT INTO adoptiert VALUES (10, 2, DATE '2022-04-18', 7);
INSERT INTO adoptiert VALUES (5, 3, DATE '2022-09-16', 7);
INSERT INTO adoptiert VALUES (6, 8, DATE '2022-12-06', 7);
`;

export const TIERHEIM_B = `
INSERT INTO Mitarbeiter VALUES (1, 'Jan', 'Kurz', 42000, 'M', 'Verwaltung');
INSERT INTO Mitarbeiter VALUES (2, 'Eva', 'Lang', 61000, 'W', 'Geschäftsleitung');
INSERT INTO Mitarbeiter VALUES (3, 'Tom', 'Wirth', 48000, 'D', 'Marketing');
INSERT INTO Mitarbeiter VALUES (4, 'Nora', 'Beck', 53000, 'W', 'Tierpflege');
INSERT INTO Mitarbeiter VALUES (5, 'Ben', 'Roth', 50500, 'M', 'Verwaltung');
INSERT INTO Mitarbeiter VALUES (6, 'Mara', 'Stein', 44000, 'W', 'Tierpflege');
INSERT INTO Mitarbeiter VALUES (7, 'Paul', 'Voss', 46000, 'M', 'Marketing');
INSERT INTO Mitarbeiter VALUES (8, 'Ida', 'Hahn', 52000, 'D', 'Verwaltung');
INSERT INTO Mitarbeiter VALUES (9, 'Karl', 'Dorn', 41000, 'M', 'Verwaltung');
INSERT INTO Mitarbeiter VALUES (10, 'Lea', 'Faber', 58000, 'W', 'Tierpflege');
INSERT INTO Adoptant VALUES (1, 'Rita', 'Arndt', 'Katze', 33);
INSERT INTO Adoptant VALUES (2, 'Olaf', 'Brink', 'Hund', 27);
INSERT INTO Adoptant VALUES (3, 'Gerd', 'Conrad', 'Hund', 61);
INSERT INTO Adoptant VALUES (4, 'Tina', 'Dietz', 'Pferd', 38);
INSERT INTO Adoptant VALUES (5, 'Uwe', 'Engel', 'Katze', 44);
INSERT INTO Adoptant VALUES (6, 'Anja', 'Falk', 'Vogel', 29);
INSERT INTO Adoptant VALUES (7, 'Hans', 'Gross', 'Hamster', 52);
INSERT INTO Adoptant VALUES (8, 'Pia', 'Haas', 'Fisch', 23);
INSERT INTO Tier VALUES (1, 'Rex', DATE '2019-04-02');
INSERT INTO Tier VALUES (2, 'Bella', DATE '2018-06-14');
INSERT INTO Tier VALUES (3, 'Rex', DATE '2020-09-30');
INSERT INTO Tier VALUES (4, 'Momo', DATE '2017-02-28');
INSERT INTO Tier VALUES (5, 'Bella', DATE '2021-01-15');
INSERT INTO Tier VALUES (6, 'Fritz', DATE '2016-11-11');
INSERT INTO Tier VALUES (7, 'Nala', DATE '2019-08-08');
INSERT INTO adoptiert VALUES (1, 1, DATE '2022-02-01', 3);
INSERT INTO adoptiert VALUES (2, 2, DATE '2021-05-20', 4);
INSERT INTO adoptiert VALUES (3, 3, DATE '2022-07-07', 4);
INSERT INTO adoptiert VALUES (4, 4, DATE '2023-01-12', 2);
INSERT INTO adoptiert VALUES (5, 5, DATE '2022-10-30', 8);
INSERT INTO adoptiert VALUES (6, 1, DATE '2022-11-11', 8);
INSERT INTO adoptiert VALUES (7, 6, DATE '2021-03-03', 10);
`;
