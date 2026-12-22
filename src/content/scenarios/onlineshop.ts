// Szenario "Onlineshop": Produkte, Mitarbeitende, Kunden und Bestellungen (9. Übungsblatt, Aufgaben zu Mengenoperatoren und Unterabfragen).
// Alle Personen sind erfunden.

export const SHOP_SCHEMA = `
CREATE TABLE Produkte (
  ProduktID         NUMBER PRIMARY KEY,
  Produktname       VARCHAR2(100) NOT NULL,
  Preis             NUMBER(10,2) NOT NULL,
  Menge             NUMBER,
  Herstellungsdatum DATE,
  Ablaufdatum       DATE
);

CREATE TABLE Mitarbeiter (
  MitarbeiterID       NUMBER PRIMARY KEY,
  Name                VARCHAR2(100) NOT NULL,
  Eintrittsdatum      DATE,
  ArbeitsstundenWoche NUMBER,
  Jahrestage          NUMBER
);

CREATE TABLE Kunden (
  KundenID            NUMBER PRIMARY KEY,
  MitarbeiterID       NUMBER REFERENCES Mitarbeiter (MitarbeiterID),
  Vorname             VARCHAR2(50) NOT NULL,
  Nachname            VARCHAR2(50) NOT NULL,
  Geburtsdatum        DATE,
  Registrierungsdatum DATE
);

CREATE TABLE Bestellungen (
  BestellID    NUMBER PRIMARY KEY,
  KundenID     NUMBER REFERENCES Kunden (KundenID),
  ProduktID    NUMBER REFERENCES Produkte (ProduktID),
  Bestelldatum DATE,
  Lieferdatum  DATE
);`;

export const SHOP_TABLES = ['Produkte', 'Mitarbeiter', 'Kunden', 'Bestellungen'];
export const SHOP_RELATIONS = [
  'Produkte (ProduktID, Produktname, Preis, Menge, Herstellungsdatum, Ablaufdatum)',
  'Mitarbeiter (MitarbeiterID, Name, Eintrittsdatum, ArbeitsstundenWoche, Jahrestage)',
  'Kunden (KundenID, MitarbeiterID <fk>, Vorname, Nachname, Geburtsdatum, Registrierungsdatum)',
  'Bestellungen (BestellID, KundenID <fk>, ProduktID <fk>, Bestelldatum, Lieferdatum)',
];

export const SHOP_A = `
INSERT INTO Produkte VALUES (1, 'Laptop', 899.99, 50, DATE '2023-05-01', DATE '2026-05-01');
INSERT INTO Produkte VALUES (2, 'Smartphone', 499.99, 100, DATE '2024-01-01', DATE '2027-01-01');
INSERT INTO Produkte VALUES (3, 'Kopfhörer', 79.99, 200, DATE '2022-11-15', DATE '2025-11-15');
INSERT INTO Produkte VALUES (4, 'Tischlampe', 29.99, 150, DATE '2023-03-10', DATE '2026-03-10');
INSERT INTO Produkte VALUES (5, 'Maus', 19.99, 300, DATE '2024-06-20', DATE '2027-06-20');

INSERT INTO Mitarbeiter VALUES (1, 'Max Mustermann', DATE '2020-06-15', 40, 30);
INSERT INTO Mitarbeiter VALUES (2, 'Anna Schmidt', DATE '2018-04-10', 35, 28);
INSERT INTO Mitarbeiter VALUES (3, 'John Doe', DATE '2022-09-01', 45, 35);
INSERT INTO Mitarbeiter VALUES (4, 'Maria Müller', DATE '2019-11-23', 40, 33);
INSERT INTO Mitarbeiter VALUES (5, 'Peter Becker', DATE '2021-02-10', 38, 25);

INSERT INTO Kunden VALUES (1, 1, 'Tom', 'Müller', DATE '1990-05-15', DATE '2023-07-01');
INSERT INTO Kunden VALUES (2, 1, 'Anna', 'Schulze', DATE '1985-08-22', DATE '2022-12-10');
INSERT INTO Kunden VALUES (3, 2, 'Sarah', 'Meyer', DATE '1995-01-05', DATE '2024-01-05');
INSERT INTO Kunden VALUES (4, 2, 'Michael', 'Schmitt', DATE '1989-11-30', DATE '2021-04-23');
INSERT INTO Kunden VALUES (5, 3, 'Lena', 'Becker', DATE '1992-02-17', DATE '2023-09-15');

INSERT INTO Bestellungen VALUES (1, 1, 3, DATE '2023-08-01', DATE '2023-08-05');
INSERT INTO Bestellungen VALUES (2, 2, 1, DATE '2023-12-01', DATE '2023-12-10');
INSERT INTO Bestellungen VALUES (3, 3, 3, DATE '2024-01-10', DATE '2024-01-12');
INSERT INTO Bestellungen VALUES (4, 4, 1, DATE '2021-05-15', DATE '2021-05-20');
INSERT INTO Bestellungen VALUES (5, 5, 5, DATE '2023-11-18', DATE '2023-11-22');
INSERT INTO Bestellungen VALUES (6, 1, 1, DATE '2023-09-10', DATE '2023-09-15');
INSERT INTO Bestellungen VALUES (7, 1, 5, DATE '2023-11-06', DATE '2023-11-03');
INSERT INTO Bestellungen VALUES (8, 3, 1, DATE '2024-01-17', DATE '2024-01-15');
INSERT INTO Bestellungen VALUES (9, 4, 3, DATE '2021-06-20', DATE '2021-06-25');
INSERT INTO Bestellungen VALUES (10, 5, 3, DATE '2023-10-05', DATE '2023-10-08');
`;

export const SHOP_B = `
INSERT INTO Produkte VALUES (1, 'Monitor', 249.00, 80, DATE '2023-02-01', DATE '2028-02-01');
INSERT INTO Produkte VALUES (2, 'Tastatur', 59.90, 150, DATE '2024-04-10', DATE '2027-04-10');
INSERT INTO Produkte VALUES (3, 'Webcam', 89.00, 40, DATE '2022-09-05', DATE '2025-09-05');
INSERT INTO Produkte VALUES (4, 'Kabel', 9.90, 500, DATE '2024-01-15', DATE '2026-01-15');
INSERT INTO Produkte VALUES (5, 'Drucker', 179.00, 30, DATE '2023-07-20', DATE '2026-12-20');
INSERT INTO Mitarbeiter VALUES (1, 'Lea Kraus', DATE '2019-03-01', 40, 30);
INSERT INTO Mitarbeiter VALUES (2, 'Ben Voigt', DATE '2021-08-16', 28, 26);
INSERT INTO Mitarbeiter VALUES (3, 'Mia Sommer', DATE '2020-01-06', 42, 32);
INSERT INTO Mitarbeiter VALUES (4, 'Jan Rieger', DATE '2023-05-02', 30, 24);
INSERT INTO Kunden VALUES (1, 1, 'Olga', 'Wirth', DATE '1988-03-12', DATE '2022-03-01');
INSERT INTO Kunden VALUES (2, 2, 'Paul', 'Lenz', DATE '1993-07-07', DATE '2024-02-10');
INSERT INTO Kunden VALUES (3, 3, 'Nina', 'Frei', DATE '1991-10-20', DATE '2023-06-30');
INSERT INTO Kunden VALUES (4, 1, 'Karl', 'Hesse', DATE '1980-12-01', DATE '2021-11-11');
INSERT INTO Kunden VALUES (5, 3, 'Eva', 'Stolz', DATE '1997-04-18', DATE '2024-03-03');
INSERT INTO Kunden VALUES (6, 3, 'Tim', 'Gross', DATE '1994-09-09', DATE '2023-02-02');
INSERT INTO Bestellungen VALUES (1, 1, 1, DATE '2023-02-01', DATE '2023-02-05');
INSERT INTO Bestellungen VALUES (2, 1, 2, DATE '2023-05-10', DATE '2023-05-12');
INSERT INTO Bestellungen VALUES (3, 1, 4, DATE '2023-06-01', DATE '2023-06-02');
INSERT INTO Bestellungen VALUES (4, 2, 1, DATE '2024-03-01', DATE '2024-02-27');
INSERT INTO Bestellungen VALUES (5, 3, 3, DATE '2023-08-14', DATE '2023-08-18');
INSERT INTO Bestellungen VALUES (6, 3, 3, DATE '2024-01-09', DATE '2024-01-13');
INSERT INTO Bestellungen VALUES (7, 5, 5, DATE '2024-04-01', DATE '2024-04-04');
INSERT INTO Bestellungen VALUES (8, 4, 2, DATE '2022-02-02', DATE '2022-02-09');
INSERT INTO Bestellungen VALUES (9, 5, 1, DATE '2024-05-05', DATE '2024-05-04');
`;
