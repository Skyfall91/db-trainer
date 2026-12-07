import { useEffect, useMemo, useState } from 'react';
import { track } from '../analytics';
import { ErrorReportButton } from '../components/ErrorReportButton';
import { DataTable } from '../components/DataTable';
import { distractors, evaluate, raTables, raTasks, selectedRows, showTask, type RaTask } from '../content/algebra';
import { freshOrder, touchSeen } from '../logic/seen';
import { isDone, markDone, useProgress } from '../progress';

const btn = 'rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-50';
const btnGhost = 'rounded-lg border border-line bg-surface px-4 py-2 font-semibold';

const shuffle = <T,>(a: T[]): T[] => {
  const c = [...a];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};
const text = (rows: (string | number)[][]) => rows.map((r) => r.map(String));

function RaCard({ task, onNext }: { task: RaTask; onNext: () => void }) {
  const tab = raTables[task.table];
  const options = useMemo(() => shuffle([task, ...shuffle(distractors(task)).slice(0, 3)]), [task]);
  const right = showTask(task);
  const rightRows = selectedRows(task);
  const [pick, setPick] = useState<string | null>(null);
  const [rows, setRows] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [started] = useState(Date.now());
  const exprOk = pick === right;
  const rowsOk = rows.length === rightRows.length && rightRows.every((i) => rows.includes(i));
  const ok = exprOk && rowsOk;
  const result = evaluate(task);

  const check = () => {
    setChecked(true);
    if (ok) markDone(`ra:${task.id}`);
    track({ k: 'i', i: `ra:${task.id}`, tp: '09-ra', ch: '09', ok: ok ? 1 : 0, s: Math.min(3600, Math.round((Date.now() - started) / 1000)), a: 1, h: 0, src: 'u' });
  };

  return (
    <section className="rounded-card border border-line bg-surface p-5">
      <h2 className="text-lg font-bold">{task.text}</h2>
      <div className="mt-3 overflow-x-auto">
        <DataTable table={{ columns: tab.columns, rows: text(tab.rows), pk: [tab.columns[0]] }} caption={`Tabelle ${tab.name}`} />
      </div>

      <fieldset className="mt-4" disabled={checked}>
        <legend className="font-semibold">1. Welcher Ausdruck der Relationalen Algebra passt?</legend>
        <div className="mt-2 space-y-2">
          {options.map((o) => {
            const s = showTask(o);
            return (
              <label key={s} className={`flex items-center gap-2 rounded-lg border p-2 ${checked && s === right ? 'border-ok bg-ok-bg' : checked && s === pick ? 'border-bad bg-bad-bg' : 'border-line'}`}>
                <input type="radio" name="ra-expr" checked={pick === s} onChange={() => setPick(s)} />
                <span className="overflow-x-auto font-mono text-sm">{s}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-4" disabled={checked}>
        <legend className="font-semibold">2. Welche Zeilen der Tabelle kommen im Ergebnis vor?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {tab.rows.map((r, i) => (
            <label key={i} className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${checked && rightRows.includes(i) ? 'border-ok bg-ok-bg' : checked && rows.includes(i) ? 'border-bad bg-bad-bg' : 'border-line'}`}>
              <input type="checkbox" checked={rows.includes(i)} onChange={(e) => setRows(e.target.checked ? [...rows, i] : rows.filter((x) => x !== i))} />
              {String(r[0])} · {String(r[1])}
            </label>
          ))}
        </div>
      </fieldset>

      {checked && (
        <div role="status" className={`mt-4 rounded-lg p-3 text-sm ${ok ? 'bg-ok-bg' : 'bg-bad-bg'}`}>
          <strong className={ok ? 'text-ok' : 'text-bad'}>{ok ? 'Richtig.' : 'Nicht ganz.'}</strong>{' '}
          {!exprOk && <span>Der passende Ausdruck ist <span className="font-mono">{right}</span>. </span>}
          {!rowsOk && <span>Im Ergebnis stehen {rightRows.length} Zeile(n). </span>}
          <div className="mt-2 overflow-x-auto">
            <DataTable table={{ columns: result.columns, rows: text(result.rows), pk: [] }} caption="Ergebnis" />
          </div>
          <p className="mt-2 text-muted">
            {task.where ? 'σ wählt die Zeilen, ' : ''}
            {task.cols ? 'π wählt (und benennt) die Spalten' : 'ohne π bleiben alle Spalten erhalten'}.
          </p>
          {!ok && <ErrorReportButton itemId={`ra:${task.id}`} topic="Relationale Algebra" />}
        </div>
      )}

      <div className="mt-4 flex gap-3">
        {!checked ? (
          <>
            <button className={btn} disabled={!pick} onClick={check}>
              Prüfen
            </button>
            <button className={btnGhost} onClick={onNext}>
              Überspringen
            </button>
          </>
        ) : (
          <button className={btn} onClick={onNext}>
            Nächste Aufgabe
          </button>
        )}
      </div>
    </section>
  );
}

export function AlgebraPage() {
  useProgress();
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState(0);
  const order = useMemo(() => {
    const id = (t: RaTask) => `ra:${t.id}`;
    return [...freshOrder(raTasks.filter((t) => !isDone(id(t))), id), ...freshOrder(raTasks.filter((t) => isDone(id(t))), id)];
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const task = order[pos];
  useEffect(() => {
    if (task) touchSeen(`ra:${task.id}`);
  }, [task]);
  const next = () => {
    if (pos + 1 < order.length) setPos(pos + 1);
    else {
      setRound(round + 1);
      setPos(0);
    }
  };
  const done = raTasks.filter((t) => isDone(`ra:${t.id}`)).length;
  return (
    <>
      <a href="#/" className="inline-block py-2 text-sm underline">
        ← Start
      </a>
      <h1 className="mt-2 text-3xl font-bold">Relationale Algebra</h1>
      <p className="mt-2 max-w-2xl text-muted">
        π sucht Spalten heraus (Projektion), σ sucht Zeilen heraus (Selektion), ↔ benennt eine Ausgabespalte um. Aufgaben nach Skript 09 und dem 7. Übungsblatt.
        <span className="ml-2 text-sm">{done} von {raTasks.length} gelöst</span>
      </p>
      <div className="mt-4">{task && <RaCard key={`${task.id}-${round}-${pos}`} task={task} onNext={next} />}</div>
    </>
  );
}
