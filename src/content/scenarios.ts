// Fall-Datenbanken (Szenarien) fuer DQL/DML. Jedes Szenario hat einen sichtbaren
// Datenbestand A und einen verdeckten Datenbestand B mit gleicher Struktur, aber
// anderen Werten: Wer Werte fest eintraegt statt Bedingungen zu formulieren, faellt auf.
//
// Neues Szenario: Datei in content/scenarios/ anlegen und hier eintragen.

import { DATA_A, DATA_B, HOCHSCHULE_SCHEMA, HOCHSCHULE_TABLES } from './hochschule';
import { GASTRO_A, GASTRO_B, GASTRO_RELATIONS, GASTRO_SCHEMA } from './scenarios/gastro';
import { MARKTPLATZ_A, MARKTPLATZ_B, MARKTPLATZ_RELATIONS, MARKTPLATZ_SCHEMA, MARKTPLATZ_TABLES } from './scenarios/marktplatz';
import { FIRMA_A, FIRMA_B, FIRMA_RELATIONS, FIRMA_SCHEMA } from './scenarios/firma';
import { COWORKERS_A, COWORKERS_B, COWORKERS_RELATIONS, COWORKERS_SCHEMA } from './scenarios/coworkers';
import { TIERHEIM_A, TIERHEIM_B, TIERHEIM_RELATIONS, TIERHEIM_SCHEMA, TIERHEIM_TABLES } from './scenarios/tierheim';
import { ABGABEN_A, ABGABEN_B, ABGABEN_RELATIONS, ABGABEN_SCHEMA, ABGABEN_TABLES } from './scenarios/abgaben';
import { AUTOHAUS_A, AUTOHAUS_B, AUTOHAUS_RELATIONS, AUTOHAUS_SCHEMA, AUTOHAUS_TABLES } from './scenarios/autohaus';
import { SHOP_A, SHOP_B, SHOP_RELATIONS, SHOP_SCHEMA, SHOP_TABLES } from './scenarios/onlineshop';
import { PROJEKTE_A, PROJEKTE_B, PROJEKTE_RELATIONS, PROJEKTE_SCHEMA } from './scenarios/projekte';

export interface Scenario {
  id: string;
  name: string;
  description: string;
  /** Bezug auf die Vorlesung */
  origin: string;
  schema: string;
  dataA: string;
  dataB: string;
  /** Tabellen in sinnvoller Reihenfolge (Eltern vor Kindern) */
  tables: string[];
  /** Relationenschema in Vorlesungsnotation */
  relations: string[];
}

export const scenarios: Scenario[] = [
  {
    id: 'hochschule',
    name: 'Kursverwaltung',
    description: 'Fachbereiche, Professorinnen und Professoren, Studierende, Kurse und Anmeldungen mit Noten.',
    origin: 'Übung 05 (Kurs, Student, Anmelden), Skript 04/05 (Prof, Fachbereich)',
    schema: HOCHSCHULE_SCHEMA,
    dataA: DATA_A,
    dataB: DATA_B,
    tables: HOCHSCHULE_TABLES,
    relations: [
      'Fachbereich (FB_Nr, FB_Name)',
      'Prof (P_Nr, Name, FB_Nr <fk>, Raum)',
      'Student (Matrikelnummer, Namen, Studiengang, Semester, Geburtsdatum)',
      'Kurs (Kurs_ID, Bezeichnung, ECTS, P_Nr <fk>)',
      'Anmelden (Kurs_ID <fk>, Matrikelnummer <fk>, Anmeldedatum, Note)',
    ],
  },
  {
    id: 'gastro',
    name: 'Gastro',
    description: 'Bars, Cocktails, Zutaten, Rezepte und die Getränkekarte jeder Bar mit Preisen.',
    origin: 'Skript 01/02: Datenbank für einen Gastroüberblick (Bars, Cocktails, Zutaten)',
    schema: GASTRO_SCHEMA,
    dataA: GASTRO_A,
    dataB: GASTRO_B,
    tables: ['Bar', 'Cocktail', 'Zutat', 'Rezept', 'Karte'],
    relations: GASTRO_RELATIONS,
  },
  {
    id: 'projekte',
    name: 'Projekte',
    description: 'Abteilungen, Mitarbeitende mit Vorgesetzten (Selbstreferenz), Projekte und Rollen.',
    origin: 'Skript 03–05: Mitarbeiterin arbeitet in Projekt mit Rolle, Vorgesetzte, Abteilung',
    schema: PROJEKTE_SCHEMA,
    dataA: PROJEKTE_A,
    dataB: PROJEKTE_B,
    tables: ['Abteilung', 'Mitarbeiter', 'Projekt', 'Arbeitet_in'],
    relations: PROJEKTE_RELATIONS,
  },
  {
    id: 'firma',
    name: 'Firma',
    description: 'Eine Tabelle mit Mitarbeitern, Abteilung, Gehalt und Arbeitszeit: die Abfragen aus dem 7. Übungsblatt.',
    origin: 'Übung 7 (SELECT-Befehle)',
    schema: FIRMA_SCHEMA,
    dataA: FIRMA_A,
    dataB: FIRMA_B,
    tables: ['Mitarbeiter'],
    relations: FIRMA_RELATIONS,
  },
  {
    id: 'coworkers',
    name: 'Coworkers',
    description: 'Mitarbeitende mit Adresse (teilweise NULL), Gehalt und Einstellungsdatum sowie die Projekte, die sie leiten.',
    origin: 'Folien zu SQL-DQL 2 (Hörsaalübungen zu WHERE, Datum und Outer Joins)',
    schema: COWORKERS_SCHEMA,
    dataA: COWORKERS_A,
    dataB: COWORKERS_B,
    tables: ['Coworkers', 'Projects'],
    relations: COWORKERS_RELATIONS,
  },
  {
    id: 'tierheim',
    name: 'Tierheim',
    description: 'Mitarbeitende, Adoptierende, Tiere und die Adoptionen mit Datum.',
    origin: 'Übung 8, Aufgabe 1 (SELECT-Befehle mit Selektion)',
    schema: TIERHEIM_SCHEMA,
    dataA: TIERHEIM_A,
    dataB: TIERHEIM_B,
    tables: TIERHEIM_TABLES,
    relations: TIERHEIM_RELATIONS,
  },
  {
    id: 'abgaben',
    name: 'Abgaben',
    description: 'Studierende, Kurse, Aufgaben mit Abgabedatum und Einreichungen mit Zeitstempel.',
    origin: 'Übung 8, Aufgabe 2 (SELECT-Befehle mit JOINs)',
    schema: ABGABEN_SCHEMA,
    dataA: ABGABEN_A,
    dataB: ABGABEN_B,
    tables: ABGABEN_TABLES,
    relations: ABGABEN_RELATIONS,
  },
  {
    id: 'autohaus',
    name: 'Autohaus',
    description: 'Verkäuferinnen, Kunden, Fahrzeuge und Verkäufe mit Datum und Endpreis.',
    origin: 'Hörsaalübung in Skript 10 (SQL-DQL 2/3)',
    schema: AUTOHAUS_SCHEMA,
    dataA: AUTOHAUS_A,
    dataB: AUTOHAUS_B,
    tables: AUTOHAUS_TABLES,
    relations: AUTOHAUS_RELATIONS,
  },
  {
    id: 'onlineshop',
    name: 'Onlineshop',
    description: 'Produkte mit Preis und Lagermenge, Mitarbeitende, Kunden und ihre Bestellungen mit Bestell- und Lieferdatum.',
    origin: 'Übung 9 (SELECT mit Mengenoperatoren und Unterabfragen)',
    schema: SHOP_SCHEMA,
    dataA: SHOP_A,
    dataB: SHOP_B,
    tables: SHOP_TABLES,
    relations: SHOP_RELATIONS,
  },
  {
    id: 'marktplatz',
    name: 'Marktplatz',
    description: 'Nutzerinnen als Kundinnen oder Herstellerinnen, Artikel aus Komponenten und Käufe, mit den Constraints aus Übung 5.',
    origin: 'Übung 5 (Nutzer/Artikel/Komponente) und Übung 6 (DML)',
    schema: MARKTPLATZ_SCHEMA,
    dataA: MARKTPLATZ_A,
    dataB: MARKTPLATZ_B,
    tables: MARKTPLATZ_TABLES,
    relations: MARKTPLATZ_RELATIONS,
  },
  {
    id: 'marktplatz-leer',
    name: 'Marktplatz (leer)',
    description: 'Dieselben Tabellen wie im Marktplatz, aber ohne Daten: zum Einfügen eigener Datensätze.',
    origin: 'Übung 6 Aufgabe 2a',
    schema: MARKTPLATZ_SCHEMA,
    dataA: '',
    dataB: '',
    tables: MARKTPLATZ_TABLES,
    relations: MARKTPLATZ_RELATIONS,
  },
];

export const scenarioById = (id = 'hochschule'): Scenario => scenarios.find((s) => s.id === id) ?? scenarios[0];

export const LEVEL_NAME = { 1: 'Leicht', 2: 'Mittel', 3: 'Schwer' } as const;
