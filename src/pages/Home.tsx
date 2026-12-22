import { config } from '../config';
import { L, getLang, t } from '../i18n';
import { UPDATES } from '../content/updates';
import { openMistakes, useProgress } from '../progress';
import { readiness } from './ProgressPage';

interface Module {
  title: string;
  script: string;
  text: string;
  href?: string;
  /** Kommt später: Kachel ohne Link mit Hinweis */
  soon?: boolean;
}

const modules: Module[] = [
  {
    title: L('Modellierung: Kardinalitäten'),
    script: L('Skript 02'),
    text: L('Kardinalitäten aus Anforderungen lesen und in Krähenfußnotation darstellen.'),
    href: '#/modellierung',
  },
  {
    title: L('Spezialisierung'),
    script: L('Skript 03'),
    text: L('Disjunkt oder überlappend, vollständig oder partiell: 32 Aufgaben mit Diagramm.'),
    href: '#/modellierung/spezialisierung',
  },
  {
    title: L('Relationenmodell'),
    script: L('Skript 04'),
    text: L('Vom ER-Modell zur Relation: Wohin kommt der Fremdschlüssel, NOT NULL, Zuordnungsrelationen.'),
    href: '#/relationen',
  },
  {
    title: L('Normalformen'),
    script: L('Skript 05'),
    text: L('1NF, 2NF und 3NF einzeln trainieren oder alles gemischt, auch mit Aufgaben, bei denen du selbst feststellst, wie weit es geht: 32 Aufgaben.'),
    href: '#/normalisierung',
  },
  {
    title: L('SQL-DDL'),
    script: L('Skript 06'),
    text: L('CREATE, ALTER, DROP und Constraints, geprüft an echtem Verhalten.'),
    href: '#/ddl',
  },
  {
    title: L('SQL-DML'),
    script: L('Übung 6'),
    text: L('INSERT, UPDATE, DELETE, Fehler in Skripten erkennen und Constraints prüfen auf der Marktplatz-Datenbank.'),
    href: '#/dml',
  },
  {
    title: L('Relationale Algebra'),
    script: L('Skript 09'),
    text: L('Projektion, Selektion und Umbenennung: Anfragen als Ausdruck schreiben und das Ergebnis bestimmen.'),
    href: '#/algebra',
  },
  {
    title: L('SQL-DQL'),
    script: L('Skript 09 bis 11 · Übung 7 bis 9'),
    text: L('Abfragen mit SELECT: Spalten, Ausdrücke, Funktionen, Aggregation, GROUP BY, HAVING, ORDER BY, WHERE-Operatoren, Datum, Joins, Mengenoperatoren und Unterabfragen.'),
    href: '#/dql',
  },
  {
    title: L('Transaktionen und ACID'),
    script: L('Skript 08'),
    text: L('ACID-Eigenschaften zuordnen, Abläufe mit Lost Update, Dirty Read und Phantom erkennen und die Crash Recovery mit REDO und UNDO durchspielen.'),
    href: '#/transaktionen',
  },
  {
    title: L('Textaufgaben'),
    script: L('Klausurvorbereitung'),
    text: L('Aus Anforderungstexten Entitäten, Beziehungen, Kardinalitäten und Schlüssel erkennen und das Relationenschema ableiten.'),
    href: '#/textaufgaben',
  },
  {
    title: L('Praktikum'),
    script: L('Übungen'),
    text: L('Arbeiten wie im SQL Developer, aber im Browser: Datenbank bleibt erhalten, Fehlermeldungen, COMMIT/ROLLBACK, ER-Modell auf Knopfdruck.'),
    href: '#/praktikum',
  },
  {
    title: L('Zufallsmodus'),
    script: L('alle Kapitel'),
    text: L('Alle Aufgaben gemischt üben oder MCT 1 und MCT 2 gezielt trainieren. Schrittweise Denkhilfen gibt es im Übungsmodus.'),
    href: '#/zufall',
  },
  {
    title: L('Prüfungsmodus'),
    script: L('alle Kapitel'),
    text: L('Probeklausur mit Zeitlimit, ohne Hilfen, mit Auswertung nach Kapiteln.'),
    href: '#/pruefung',
  },
  {
    title: L('Feedback'),
    script: L('Mitmachen'),
    text: L('Was läuft gut, was fehlt, wo hakt es? Dein Feedback entscheidet, was als Nächstes besser wird.'),
    href: '#/feedback',
  },
];

export function Home() {
  const d = useProgress();
  const r = readiness(d);
  const mistakeCount = openMistakes(d).length;
  return (
    <>
      <h1 className="text-3xl font-bold">{config.appName}</h1>
      <p className="mt-2 max-w-2xl text-muted">
        {t(config.tagline)}. {t('Die Module folgen den Vorlesungsskripten. Keine Anmeldung im Trainer, kein Tracking.')}
      </p>
      <section aria-label={t('Neuigkeiten')} className="mt-4 max-w-2xl rounded-lg border border-line bg-surface p-3 text-sm">
        <h2 className="font-semibold">{t('Neuigkeiten')}</h2>
        <ul className="mt-1 space-y-1">
          {UPDATES.map((u) => (
            <li key={u.version}>
              <span className="font-semibold">{u.date}</span> <span className="text-muted">({u.version})</span>: {t(u.text)}
            </li>
          ))}
        </ul>
      </section>
      {getLang() === 'en' && (
        <p role="note" className="mt-3 max-w-2xl rounded-lg border border-line bg-surface p-3 text-sm">
          {t('Hinweis: Die Oberfläche gibt es auch auf Englisch, die Lerninhalte (Fragen, Aufgaben, Erklärungen) sind bislang nur auf Deutsch verfügbar.')}
        </p>
      )}
      <a
        href="#/fortschritt"
        className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border-2 p-5 no-underline ${
          r.ready ? 'border-ok bg-ok-bg' : 'border-brand bg-surface'
        }`}
      >
        <span>
          <span className="block text-sm font-semibold text-muted">{t('Dein Stand')}</span>
          <span className="mt-1 block text-2xl font-bold">{t(r.title)}</span>
          <span className="mt-1 block text-sm text-muted">
            {t('{n} Probeklausuren · {a} von {b} in Folge bestanden · {c} von {e} Wissensfragen sicher', { n: d.exams.length, a: Math.min(r.streak, config.readyStreak), b: config.readyStreak, c: r.sure, e: r.total })}
          </span>
        </span>
        <span className="font-semibold underline">{t('Zum Fortschritt →')}</span>
      </a>
      {mistakeCount > 0 && (
        <a href="#/fehler" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-4 no-underline">
          <span><strong>{t('Fehlertrainer')}</strong> · {t('Noch offene Fehler')}: {mistakeCount}</span>
          <span className="font-semibold underline">{t('Nur Fehler üben')} →</span>
        </a>
      )}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {modules.map((m) => (
          <li key={m.title} className="flex flex-col rounded-card border border-line bg-surface p-5">
            <span className="text-xs font-semibold text-muted">{t(m.script)}</span>
            <h2 className="mt-1 text-lg font-bold">{t(m.title)}</h2>
            <p className="mt-1 flex-1 text-sm text-muted">{t(m.text)}</p>
            {m.href ? (
              <a
                href={m.href}
                className="mt-4 inline-block self-start rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast no-underline"
              >
                {t('Starten')}
              </a>
            ) : (
              <span className="mt-4 inline-block self-start rounded-lg border border-line px-3 py-1 text-sm text-muted">
                {m.soon ? t('Coming soon') : t('in Arbeit')}
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
