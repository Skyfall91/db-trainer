// Szenario "Autohaus": Verkäuferinnen, Kunden, Fahrzeuge und Verkäufe (Hörsaalübung zu SQL-DQL 2).
// Alle Personen und Firmen sind erfunden.

export const AUTOHAUS_SCHEMA = `
CREATE TABLE Verkaeufer (
  Verkaeufer_ID  INTEGER PRIMARY KEY,
  Name           VARCHAR2(100) NOT NULL,
  Telefonnummer  VARCHAR2(20),
  Abteilung      VARCHAR2(50)
);

CREATE TABLE Kunde (
  Kunde_ID       INTEGER PRIMARY KEY,
  Verkaeufer_ID  INTEGER REFERENCES Verkaeufer (Verkaeufer_ID),
  Name           VARCHAR2(100) NOT NULL,
  E_Mail         VARCHAR2(100) NOT NULL UNIQUE,
  Telefonnummer  VARCHAR2(20),
  Adresse        VARCHAR2(255)
);

CREATE TABLE Fahrzeug (
  Fahrzeug_ID  INTEGER PRIMARY KEY,
  Modell       VARCHAR2(100) NOT NULL,
  Marke        VARCHAR2(50) NOT NULL,
  Baujahr      DATE NOT NULL,
  Preis        NUMBER(10,2) NOT NULL
);

CREATE TABLE Verkauf (
  Verkauf_ID     INTEGER PRIMARY KEY,
  Fahrzeug_ID    INTEGER NOT NULL REFERENCES Fahrzeug (Fahrzeug_ID),
  Kunde_ID       INTEGER NOT NULL REFERENCES Kunde (Kunde_ID),
  Verkaeufer_ID  INTEGER NOT NULL REFERENCES Verkaeufer (Verkaeufer_ID),
  Verkaufsdatum  DATE NOT NULL,
  Endpreis       NUMBER(10,2) NOT NULL
);`;

export const AUTOHAUS_TABLES = ['Verkaeufer', 'Kunde', 'Fahrzeug', 'Verkauf'];
export const AUTOHAUS_RELATIONS = [
  'Verkaeufer (Verkaeufer_ID, Name, Telefonnummer, Abteilung)',
  'Kunde (Kunde_ID, Verkaeufer_ID <fk>, Name, E_Mail, Telefonnummer, Adresse)',
  'Fahrzeug (Fahrzeug_ID, Modell, Marke, Baujahr, Preis)',
  'Verkauf (Verkauf_ID, Fahrzeug_ID <fk>, Kunde_ID <fk>, Verkaeufer_ID <fk>, Verkaufsdatum, Endpreis)',
];

export const AUTOHAUS_A = `
INSERT INTO Verkaeufer VALUES (1, 'Anna Becker', '0221-1001', 'Neuwagen');
INSERT INTO Verkaeufer VALUES (2, 'Jonas Weber', '0221-1002', 'Gebrauchtwagen');
INSERT INTO Verkaeufer VALUES (3, 'Leonie Schulz', '0221-1003', 'Neuwagen');
INSERT INTO Verkaeufer VALUES (4, 'Murat Yilmaz', '0221-1004', 'Gewerbe');
INSERT INTO Verkaeufer VALUES (5, 'Sophie Neumann', '0221-1005', 'Gebrauchtwagen');
INSERT INTO Kunde VALUES (1, 1, 'Thomas Müller', 'thomas.mueller@mail.example', '0170-111', 'Hauptstr. 1, Köln');
INSERT INTO Kunde VALUES (2, 1, 'Sabine Klein', 'sabine.klein@mail.example', '0170-222', 'Ringweg 5, Bonn');
INSERT INTO Kunde VALUES (3, 4, 'Bau GmbH Oberberg', 'info@bau-oberberg.example', '02261-333', 'Industriestr. 9, Gummersbach');
INSERT INTO Kunde VALUES (4, 2, 'Julia Hoffmann', 'julia.hoffmann@mail.example', NULL, 'Bahnhofstr. 12, Siegen');
INSERT INTO Kunde VALUES (5, 3, 'Max Berger', 'max.berger@mail.example', '0170-555', 'Lindenallee 3, Leverkusen');
INSERT INTO Kunde VALUES (6, 2, 'Lena Fischer', 'lena.fischer@mail.example', '0170-666', 'Gartenweg 7, Wipperfürth');
INSERT INTO Kunde VALUES (7, 5, 'Kevin Schmitz', 'kevin.schmitz@mail.example', NULL, 'Dörnerweg 4, Gummersbach');
INSERT INTO Fahrzeug VALUES (1, 'Golf 8', 'VW', DATE '2024-01-01', 28500);
INSERT INTO Fahrzeug VALUES (2, 'Passat Variant', 'VW', DATE '2023-01-01', 34900);
INSERT INTO Fahrzeug VALUES (3, 'A4 Avant', 'Audi', DATE '2023-01-01', 36900);
INSERT INTO Fahrzeug VALUES (4, '3er Touring', 'BMW', DATE '2022-01-01', 33900);
INSERT INTO Fahrzeug VALUES (5, 'Model 3', 'Tesla', DATE '2025-01-01', 42990);
INSERT INTO Fahrzeug VALUES (6, 'Corsa', 'Opel', DATE '2021-01-01', 17500);
INSERT INTO Fahrzeug VALUES (7, 'Transit Custom', 'Ford', DATE '2024-01-01', 38500);
INSERT INTO Verkauf VALUES (1, 1, 1, 1, DATE '2025-03-14', 27900);
INSERT INTO Verkauf VALUES (2, 2, 4, 2, DATE '2025-04-02', 33500);
INSERT INTO Verkauf VALUES (3, 3, 2, 1, DATE '2025-06-20', 35800);
INSERT INTO Verkauf VALUES (4, 4, 5, 3, DATE '2025-09-11', 32400);
INSERT INTO Verkauf VALUES (5, 5, 3, 4, DATE '2026-02-03', 41500);
INSERT INTO Verkauf VALUES (6, 6, 6, 2, DATE '2025-10-05', 16900);
INSERT INTO Verkauf VALUES (7, 7, 3, 4, DATE '2026-01-15', 37200);
`;

export const AUTOHAUS_B = `
INSERT INTO Verkaeufer VALUES (1, 'Anna Roth', '0221-2001', 'Neuwagen');
INSERT INTO Verkaeufer VALUES (2, 'Daniel Kraft', '0221-2002', 'Gebrauchtwagen');
INSERT INTO Verkaeufer VALUES (3, 'Eva Marx', '0221-2003', 'Gewerbe');
INSERT INTO Verkaeufer VALUES (4, 'Tarek Aydin', '0221-2004', 'Neuwagen');
INSERT INTO Verkaeufer VALUES (5, 'Fiona Wolf', '0221-2005', 'Gebrauchtwagen');
INSERT INTO Verkaeufer VALUES (6, 'Gero Alt', NULL, 'Neuwagen');
INSERT INTO Kunde VALUES (1, 1, 'Petra Lorenz', 'petra.lorenz@mail.example', '0171-111', 'Marktplatz 2, Köln');
INSERT INTO Kunde VALUES (2, 1, 'Uwe Brandt', 'uwe.brandt@mail.example', NULL, 'Kirchweg 8, Gummersbach');
INSERT INTO Kunde VALUES (3, 3, 'Handwerk KG', 'kontakt@handwerk-kg.example', '02261-444', 'Werkstr. 4, Gummersbach');
INSERT INTO Kunde VALUES (4, 2, 'Nina Albrecht', 'nina.albrecht@mail.example', '0171-444', 'Seeallee 1, Siegburg');
INSERT INTO Kunde VALUES (5, 4, 'Oskar Jung', 'oskar.jung@mail.example', '0171-555', 'Waldstr. 6, Overath');
INSERT INTO Kunde VALUES (6, 5, 'Mara Kunz', 'mara.kunz@mail.example', '0171-666', 'Hauptstr. 20, Gummersbach');
INSERT INTO Fahrzeug VALUES (1, 'Polo', 'VW', DATE '2023-01-01', 21900);
INSERT INTO Fahrzeug VALUES (2, 'Q5', 'Audi', DATE '2024-01-01', 52000);
INSERT INTO Fahrzeug VALUES (3, 'i4', 'BMW', DATE '2025-01-01', 58900);
INSERT INTO Fahrzeug VALUES (4, 'Ka', 'Ford', DATE '2020-01-01', 9900);
INSERT INTO Fahrzeug VALUES (5, 'Fiesta', 'Ford', DATE '2022-01-01', 15900);
INSERT INTO Fahrzeug VALUES (6, 'Octavia', 'Skoda', DATE '2024-01-01', 31500);
INSERT INTO Verkauf VALUES (1, 1, 1, 1, DATE '2025-01-20', 21000);
INSERT INTO Verkauf VALUES (2, 2, 3, 3, DATE '2025-05-30', 50500);
INSERT INTO Verkauf VALUES (3, 3, 2, 1, DATE '2025-07-14', 57000);
INSERT INTO Verkauf VALUES (4, 4, 4, 2, DATE '2025-02-14', 9500);
INSERT INTO Verkauf VALUES (5, 6, 5, 4, DATE '2025-06-01', 30800);
INSERT INTO Verkauf VALUES (6, 5, 3, 3, DATE '2025-11-23', 15400);
INSERT INTO Verkauf VALUES (7, 4, 6, 5, DATE '2025-12-02', 9400);
`;
