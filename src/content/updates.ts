// Kurze Liste der letzten Aenderungen fuer die Startseite (neueste zuerst, die letzten drei).
import { L } from '../i18n';

export type Update = { date: string; version: string; text: string };

export const UPDATES: Update[] = [
  { date: '18.12.2026', version: 'v0.17.1', text: L('MCT 1 wie der echte Test: 16 Aufgaben, 55 Punkte, 28 Minuten, neue Gewichtung und neuer Aufgabentyp „Schlüssel deuten“. MCT 2 mit halber Minute pro Punkt vorbereitet.') },
  { date: '18.12.2026', version: 'v0.17.0', text: L('Neues Kapitel SQL-DQL 3 (Skript 11, Übung 9): Mengenoperatoren, Unterabfragen und EXISTS mit 39 Aufgaben und 30 Wissensfragen. MCT 2 deckt jetzt die Skripte 07 bis 11 ab.') },
  { date: '17.12.2026', version: 'v0.16.1', text: L('Neues Fenster „Neuigkeiten“ auf der Startseite mit den letzten Änderungen.') },
];
