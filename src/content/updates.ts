// Kurze Liste der letzten Aenderungen fuer die Startseite (neueste zuerst, höchstens vier Einträge).
import { L } from '../i18n';

export type Update = { date: string; version: string; text: string };

export const UPDATES: Update[] = [
  { date: '17.12.2026', version: 'v0.16.1', text: L('Neues Fenster „Neuigkeiten“ auf der Startseite mit den letzten Änderungen.') },
  { date: '17.12.2026', version: 'v0.16.0', text: L('Neues Kapitel SQL-DQL 2 (Skript 10, Übung 8): WHERE-Operatoren, Datum und Joins mit 42 Aufgaben und 42 Wissensfragen. MCT 2 deckt jetzt die Skripte 07 bis 10 ab.') },
  { date: '08.12.2026', version: 'v0.15.0', text: L('MCT 2 (30 Fragen, 45 Punkte) zu Transaktionen, Relationaler Algebra und SQL-DQL 1. In der Auswertung steht jetzt die Aufgabenstellung.') },
];
