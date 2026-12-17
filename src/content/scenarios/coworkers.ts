// Szenario "Coworkers": Mitarbeitende und die Projekte, die sie leiten (Folien zu SQL-DQL 2, Hörsaalübungen).
// Adressen sind teilweise NULL (Selektion nach NULL-Werten). Alle Personen sind erfunden.

export const COWORKERS_SCHEMA = `
CREATE TABLE Coworkers (
  ID            NUMBER PRIMARY KEY,
  Name          VARCHAR2(30) NOT NULL,
  Age           NUMBER(3) NOT NULL,
  Address       VARCHAR2(30),
  Salary        NUMBER(8,2) NOT NULL,
  Hiring_Date   DATE NOT NULL
);

CREATE TABLE Projects (
  ID        NUMBER PRIMARY KEY,
  Name      VARCHAR2(30) NOT NULL,
  Duration  NUMBER(3) NOT NULL,
  Topic     VARCHAR2(30) NOT NULL,
  Leader    NUMBER NOT NULL REFERENCES Coworkers (ID)
);`;

export const COWORKERS_RELATIONS = [
  'Coworkers (ID, Name, Age, Address, Salary, Hiring_Date)',
  'Projects (ID, Name, Duration, Topic, Leader <fk>)',
];

export const COWORKERS_A = `
INSERT INTO Coworkers VALUES (1, 'Ramesh', 32, 'Ahmedabad', 2000, DATE '2002-01-17');
INSERT INTO Coworkers VALUES (2, 'Khilan', 25, NULL, 1500, DATE '2015-04-11');
INSERT INTO Coworkers VALUES (3, 'kaushik', 23, 'Kota', 2000, DATE '2022-09-17');
INSERT INTO Coworkers VALUES (4, 'Chaitali', 25, 'Mumbai', 6500, DATE '2021-01-17');
INSERT INTO Coworkers VALUES (5, 'Hardik', 27, 'Bhopal', 8500, DATE '1996-01-18');
INSERT INTO Coworkers VALUES (8, 'Komal', 22, NULL, 4500, DATE '2022-09-17');
INSERT INTO Projects VALUES (1, 'ChatGPT', 3, 'AI', 5);
INSERT INTO Projects VALUES (2, 'NO_SQL', 1, 'Databases', 2);
INSERT INTO Projects VALUES (3, 'Daana', 2, 'Data Analysis', 1);
INSERT INTO Projects VALUES (4, 'AutoDrive', 5, 'AI', 5);
INSERT INTO Projects VALUES (5, 'PubMed', 2, 'Knowledge Transfer', 5);
INSERT INTO Projects VALUES (6, 'DaLi', 10, 'Databases', 2);
`;

export const COWORKERS_B = `
INSERT INTO Coworkers VALUES (1, 'Mira', 31, 'Bonn', 2500, DATE '1999-03-02');
INSERT INTO Coworkers VALUES (2, 'Ole', 26, NULL, 1800, DATE '2014-01-20');
INSERT INTO Coworkers VALUES (3, 'Kai', 24, 'Kassel', 2100, DATE '2023-05-09');
INSERT INTO Coworkers VALUES (4, 'Lia', 29, 'Mainz', 7000, DATE '2019-01-11');
INSERT INTO Coworkers VALUES (5, 'Hugo', 28, NULL, 9000, DATE '2005-11-30');
INSERT INTO Coworkers VALUES (7, 'Kim', 21, 'Berlin', 4200, DATE '2022-01-03');
INSERT INTO Projects VALUES (1, 'Alpha', 4, 'AI', 5);
INSERT INTO Projects VALUES (2, 'Beta', 2, 'Databases', 2);
INSERT INTO Projects VALUES (3, 'Gamma', 1, 'Data Analysis', 5);
INSERT INTO Projects VALUES (4, 'Delta', 6, 'AI', 2);
INSERT INTO Projects VALUES (5, 'Eta', 3, 'Knowledge Transfer', 4);
INSERT INTO Projects VALUES (6, 'Theta', 9, 'Databases', 5);
INSERT INTO Projects VALUES (7, 'Zeta', 2, 'AI', 1);
`;
