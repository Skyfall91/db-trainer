import { useState } from 'react';
import type { MctItem } from '../exam/mct';

type GuidedItem = Extract<MctItem, { kind: 'pick' | 'tf' }>;

function stepsFor(item: GuidedItem): string[] {
  if (item.chapter === '02')
    return [
      'Markiere im Text die beiden beteiligten Entitäten und das Verb der Beziehung.',
      'Bestimme für jede Richtung getrennt das Minimum (kann oder muss) und das Maximum (einer oder viele).',
      'Vergleiche beide Kardinalitäten mit den Diagrammen und prüfe jede Beziehung einzeln.',
    ];
  if (item.chapter === '03')
    return [
      'Bestimme Supertyp und Subtypen aus der Beschreibung.',
      'Prüfe, ob ein Objekt zu mehreren Subtypen gehören darf: das entscheidet zwischen XOR und OR.',
      'Prüfe, ob alle Objekte mindestens einem Subtyp angehören müssen: das entscheidet zwischen vollständig und partiell.',
    ];
  if (item.chapter === '04')
    return [
      'Lies zuerst die Kardinalität jeder Beziehung aus dem Diagramm ab.',
      'Leite daraus ab, auf welche Seite der Fremdschlüssel kommt oder ob eine Zuordnungstabelle nötig ist.',
      'Prüfe zuletzt, ob die minimale Kardinalität NULL erlaubt oder NOT NULL verlangt.',
    ];
  if (item.chapter === '05')
    return [
      'Bestimme zuerst den Schlüssel und ob er aus mehreren Attributen besteht.',
      'Ordne jede funktionale Abhängigkeit ein: vollständig, partiell oder transitiv.',
      'Prüfe die Normalform und das Zielschema erst, nachdem du die Abhängigkeiten ausgewertet hast.',
    ];
  if (item.chapter === '06' || (item.chapter !== 'SQL' && item.kind === 'tf' && item.d.code))
    return [
      'Suche im Tabellencode die relevante Regel: Primärschlüssel, Fremdschlüssel, NOT NULL, UNIQUE oder CHECK.',
      'Führe die Änderungen gedanklich der Reihe nach aus und notiere, was sich im Datenbestand ändert.',
      'Prüfe für jede Aussage getrennt, ob der Befehl gelingt und ob der behauptete Wert oder Zustand entsteht.',
    ];
  if (item.chapter === '08')
    return [
      'Notiere den Ausgangsstand und markiere den letzten COMMIT als Wiederherstellungspunkt.',
      'Führe INSERT, UPDATE und DELETE der Reihe nach aus und halte den Zwischenstand fest.',
      'Wende ROLLBACK auf alle Änderungen seit dem letzten COMMIT an und prüfe dann das Endergebnis.',
    ];
  if (item.chapter === '09' && item.title?.includes('Ergebnis'))
    return [
      'Lies den Ausdruck von innen nach außen und bestimme die Reihenfolge der Operatoren.',
      'Wende σ an und notiere die Zeilen, die nach der Selektion übrig bleiben.',
      'Wende π auf diese Zwischentabelle an und vergleiche dann Spalten und Zeilen des Ergebnisses.',
    ];
  if (item.chapter === '09')
    return [
      'Übersetze die gesuchte Information in die Operatoren: σ wählt Zeilen, π wählt Spalten.',
      'Setze die Operatoren in der Reihenfolge zusammen, in der die Einschränkungen angewendet werden.',
      'Prüfe den Ausdruck an der Tabelle: passen die ausgewählten Zeilen und die ausgegebenen Spalten?',
    ];
  if (item.chapter === 'SQL')
    return [
      'Lies die Abfrage von FROM und JOIN aus: Welche Tabellenzeilen sind zunächst beteiligt?',
      'Wende WHERE, Gruppierung und HAVING in der passenden Reihenfolge an. Notiere das Zwischenergebnis.',
      'Berechne SELECT, COUNT oder SUM auf diesem Zwischenstand und vergleiche erst dann die Aussage.',
    ];
  return [
    'Formuliere die Aussage als konkrete Regel oder Bedingung.',
    'Prüfe jede Antwort einzeln anhand der Beschreibung oder des gezeigten Schemas.',
    'Wähle erst dann die Antwort, die alle gefragten Bedingungen erfüllt.',
  ];
}

export function GuidedPracticeSteps({ item }: { item: GuidedItem }) {
  const steps = stepsFor(item);
  const [visible, setVisible] = useState(1);
  const [notes, setNotes] = useState<string[]>([]);

  return (
    <section className="mt-4 border-t border-line pt-4" aria-label="Schrittweise lösen">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="font-semibold">Schrittweise lösen</h3>
        <span className="text-sm text-muted" aria-live="polite">Schritt {visible} von {steps.length}</span>
      </div>
      <ol className="mt-3 space-y-3">
        {steps.slice(0, visible).map((step, index) => (
          <li key={index} className="min-w-0">
            <p><span className="font-semibold">{index + 1}.</span> {step}</p>
            <label className="mt-2 block text-sm text-muted">
              Eigener Zwischenschritt (optional)
              <textarea
                className="mt-1 block min-h-16 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink"
                rows={2}
                value={notes[index] ?? ''}
                onChange={(event) => setNotes((current) => {
                  const next = [...current];
                  next[index] = event.target.value;
                  return next;
                })}
                placeholder="Gedanken oder Zwischenergebnis festhalten"
              />
            </label>
          </li>
        ))}
      </ol>
      {visible < steps.length ? (
        <button className="mt-3 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold" onClick={() => setVisible((count) => count + 1)}>
          Nächster Denkschritt
        </button>
      ) : (
        <p className="mt-3 text-sm text-muted">Jetzt kannst du deine Antwort prüfen. Deine Notizen werden nicht gespeichert.</p>
      )}
    </section>
  );
}
