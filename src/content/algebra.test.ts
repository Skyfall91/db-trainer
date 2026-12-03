import { describe, expect, it } from 'vitest';
import { distractors, evaluate, raTasks, raTables, selectedRows, showTask } from './algebra';

describe('Relationale Algebra', () => {
  it('Aufgaben haben eindeutige IDs und eine bekannte Tabelle', () => {
    expect(new Set(raTasks.map((t) => t.id)).size).toBe(raTasks.length);
    for (const t of raTasks) expect(raTables[t.table], t.id).toBeDefined();
  });
  it('jede Aufgabe hat mindestens drei falsche Ausdrücke mit anderem Ergebnis', () => {
    for (const t of raTasks) expect(distractors(t).length, t.id).toBeGreaterThanOrEqual(3);
  });
  it('Ergebnisse stimmen mit dem Übungsblatt überein', () => {
    const r = (id: string) => evaluate(raTasks.find((t) => t.id === id)!);
    expect(r('adopt-vorname').rows).toEqual([['Thomas'], ['Lisa'], ['Tina'], ['Jonas']]);
    expect(r('adopt-umbenennen').columns).toEqual(['AdoptantNummer', 'Alter']);
    expect(r('adopt-aelter-30').rows).toHaveLength(3);
    expect(r('adopt-jung').rows).toEqual([['Thomas'], ['Lisa']]);
    expect(r('adopt-oder').rows).toEqual([['Schmidt'], ['Weber']]);
    expect(r('artikel-preis').rows).toEqual([[101], [112]]);
    expect(r('artikel-nicht-haushalt').rows).toHaveLength(6);
    expect(r('artikel-spielzeug').rows).toEqual([['Actionfigur', 7.5]]);
    expect(r('artikel-kombi').rows).toEqual([['Zahnbürste', 37], ['Geschirrtuch', 56]]);
    expect(r('person-jung-arm').rows).toEqual([['Abel', 36000]]);
    expect(selectedRows(raTasks.find((t) => t.id === 'person-k55')!)).toEqual([0, 3]);
  });
  it('Ausdruck wird in Vorlesungsnotation angezeigt', () => {
    expect(showTask(raTasks.find((t) => t.id === 'adopt-oder')!)).toBe('π_{Nachname}(σ_{AdoptantID = 4 ∨ Alter > 50}(Adoptant))');
    expect(showTask(raTasks.find((t) => t.id === 'adopt-umbenennen')!)).toBe('π_{AdoptantID ↔ AdoptantNummer, Alter}(Adoptant)');
  });
});
