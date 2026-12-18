// Kurze Liste der letzten Aenderungen fuer die Startseite (neueste zuerst, die letzten drei).
import { L } from '../i18n';

export type Update = { date: string; version: string; text: string };

export const UPDATES: Update[] = [
  { date: '18.12.2026', version: 'v0.17.0', text: L('Neues Kapitel SQL-DQL 3 (Skript 11, Übung 9): Mengenoperatoren, Unterabfragen und EXISTS mit 39 Aufgaben und 30 Wissensfragen. MCT 2 deckt jetzt die Skripte 07 bis 11 ab.') },
  { date: '17.12.2026', version: 'v0.16.1', text: L('Neues Fenster „Neuigkeiten“ auf der Startseite mit den letzten Änderungen.') },
  { date: '17.12.2026', version: 'v0.16.0', text: L('Neues Kapitel SQL-DQL 2 (Skript 10, Übung 8): WHERE-Operatoren, Datum und Joins mit 42 Aufgaben und 42 Wissensfragen. MCT 2 deckt jetzt die Skripte 07 bis 10 ab.') },
];
