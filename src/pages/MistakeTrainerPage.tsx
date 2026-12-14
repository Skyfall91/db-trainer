import { useMemo, useState } from 'react';
import { ErrorReportButton } from '../components/ErrorReportButton';
import { CHAPTER_NAME } from '../content/mcQuestions';
import { topicById } from '../content/topics';
import { buildExam, buildPool, gradeItem, type Answer, type ExamItem, type ItemResult } from '../exam/exam';
import { MctSolution } from './MctItems';
import { deleteMistake, openMistakes, recordMistakeReview, useProgress, type ExamReplay, type MistakeEntry } from '../progress';
import { practiceHref, topicHref } from '../progressCatalog';
import { useSql } from '../useSql';
import { ItemInput, itemTitle, Solution } from './ExamPage';
import { GuidedPracticeSteps } from '../components/GuidedPracticeSteps';
import { t } from '../i18n';

const btn = 'rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-50';
const btnGhost = 'rounded-lg border border-line bg-surface px-4 py-2 font-semibold';

interface MistakeRow {
  mistake: MistakeEntry;
  item?: ExamItem;
  allowRun: boolean;
}

function chapterLabel(m: MistakeEntry) {
  return t('Kapitel') + ' ' + (CHAPTER_NAME[m.chapter] ?? m.chapter);
}

function topicLabel(m: MistakeEntry) {
  return (m.topicId && topicById(m.topicId)?.title) || chapterLabel(m);
}

function solutionFor(item: ExamItem) {
  return item.kind === 'pick' || item.kind === 'tf' ? <MctSolution item={item} /> : <Solution item={item} />;
}

function resolveRows(mistakes: MistakeEntry[], replayData: Record<string, ExamReplay> | undefined): MistakeRow[] {
  const pool = buildPool();
  const replays = new Map<string, ExamItem[]>();
  return mistakes.map((mistake) => {
    let replay: ExamReplay | undefined;
    let item: ExamItem | undefined;
    if (mistake.replayId) {
      replay = replayData?.[mistake.replayId];
      if (replay) {
        let items = replays.get(mistake.replayId);
        if (!items) {
          items = buildExam({ ...replay, format: 'mct' });
          replays.set(mistake.replayId, items);
        }
        item = items.find((candidate) => candidate.id === mistake.id);
      }
    }
    item ??= pool.find((candidate) => candidate.id === mistake.id);
    return { mistake, item, allowRun: replay?.allowRun ?? false };
  });
}

export function MistakeTrainerPage({ topicId }: { topicId?: string }) {
  const progress = useProgress();
  const { SQL } = useSql();
  const activeMistakes = useMemo(() => openMistakes(progress), [progress]);
  const rows = useMemo(() => resolveRows(activeMistakes, progress.replays), [activeMistakes, progress.replays]);
  const chapterFilter = topicId?.startsWith('kapitel-') ? topicId.slice('kapitel-'.length) : undefined;
  const topicFilter = topicId && !chapterFilter ? topicId : undefined;
  const filteredRows = rows.filter(({ mistake }) =>
    topicFilter ? mistake.topicId === topicFilter : chapterFilter ? mistake.chapter === chapterFilter : true,
  );
  const [queue, setQueue] = useState<MistakeRow[]>([]);
  const [position, setPosition] = useState(0);
  const [answer, setAnswer] = useState<Answer | undefined>();
  const [result, setResult] = useState<ItemResult | null>(null);
  const [practising, setPractising] = useState(false);

  const groups = useMemo(() => {
    const map = new Map<string, { key: string; label: string; rows: MistakeRow[] }>();
    for (const row of filteredRows) {
      const { mistake } = row;
      const key = mistake.topicId || 'kapitel-' + mistake.chapter;
      const group = map.get(key) ?? { key, label: topicLabel(mistake), rows: [] };
      group.rows.push(row);
      map.set(key, group);
    }
    return [...map.values()]
      .map((group) => ({
        ...group,
        rows: group.rows.sort((a, b) => (a.item ? itemTitle(a.item) : a.mistake.id).localeCompare(b.item ? itemTitle(b.item) : b.mistake.id, 'de')),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'de'));
  }, [filteredRows]);

  const start = (selected: MistakeRow[]) => {
    if (!selected.length) return;
    setQueue(selected);
    setPosition(0);
    setAnswer(undefined);
    setResult(null);
    setPractising(true);
  };

  const next = () => {
    setAnswer(undefined);
    setResult(null);
    if (position + 1 < queue.length) setPosition((p) => p + 1);
    else {
      setQueue([]);
      setPosition(0);
      setPractising(false);
    }
  };

  const current = queue[position];
  const currentItem = current?.item;
  const needsDatabase = currentItem?.kind === 'sql' || currentItem?.kind === 'ddl';
  const canCheck = !!currentItem && answer !== undefined && (!needsDatabase || !!SQL);
  const full = !!result && result.points === result.max;
  const routeFor = (m: MistakeEntry) => (m.topicId ? topicHref(m.topicId) : practiceHref[m.chapter] ?? '#/');

  if (practising && current) {
    const mistake = progress.mistakes?.[current.mistake.id] ?? current.mistake;
    if (!currentItem) {
      return (
        <>
          <a href="#/fehler" className="inline-block py-2 text-sm underline">← {t('Fehlertrainer')}</a>
          <h1 className="mt-2 text-3xl font-bold">{t('Aufgabe nicht verfügbar')}</h1>
          <p className="mt-3 max-w-2xl text-muted">{t('Diese Aufgabe ist im aktuellen Aufgabenbestand nicht mehr vorhanden. Du kannst sie aus dem aktiven Fehlerstapel entfernen.')}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className={btnGhost} onClick={() => deleteMistake(current.mistake.id)}>{t('Aus Fehlerliste entfernen')}</button>
            <button className={btn} onClick={next}>{t('Nächste Aufgabe')}</button>
          </div>
        </>
      );
    }
    return (
      <>
        <a href="#/fehler" className="inline-block py-2 text-sm underline">← {t('Fehlertrainer')}</a>
        <h1 className="mt-2 text-3xl font-bold">{t('Wiederholung')}</h1>
        <p className="mt-2 text-sm text-muted">
          {position + 1} von {queue.length} · {topicLabel(mistake)} · {itemTitle(currentItem)}
        </p>
        <section className="mt-4 rounded-card border border-line bg-surface p-5">
          {(currentItem.kind === 'pick' || currentItem.kind === 'tf') && <GuidedPracticeSteps key={currentItem.id} item={currentItem} />}
          <fieldset disabled={!!result}>
            <ItemInput item={currentItem} answer={answer} set={setAnswer} allowRun={current.allowRun} />
          </fieldset>
          {result && (
            <div role="status" className={full ? 'mt-4 rounded-lg bg-ok-bg p-4 text-sm' : 'mt-4 rounded-lg bg-bad-bg p-4 text-sm'}>
              <strong className={full ? 'text-ok' : 'text-bad'}>
                {full ? 'Richtig.' : result.points > 0 ? 'Teilweise richtig.' : 'Leider falsch.'}
              </strong>{' '}
              {result.points} von {result.max} Punkten.
              <p className="mt-2 text-ink">
                {mistake.streak >= 2
                  ? t('Zweimal hintereinander vollständig richtig: Fehler erledigt.')
                  : t('Noch {n} richtige Wiederholung(en) bis erledigt.', { n: 2 - mistake.streak })}
              </p>
              <div className="mt-3 border-t border-line pt-3">
                <h2 className="mb-2 font-semibold">{t('Lösung und Erklärung')}</h2>
                {solutionFor(currentItem)}
              </div>
              {!full && <ErrorReportButton itemId={currentItem.id} topic={topicLabel(mistake)} area="Fehlertrainer" />}
            </div>
          )}
          {!result ? (
            <div className="mt-4 flex flex-wrap gap-3">
              <button className={btn} disabled={!canCheck} onClick={() => {
                const graded = gradeItem(currentItem, answer, SQL);
                setResult(graded);
                recordMistakeReview(current.mistake.id, graded.points === graded.max);
              }}>
                {t('Prüfen')}
              </button>
              {needsDatabase && !SQL && <span className="self-center text-sm text-muted">{t('Datenbank wird geladen …')}</span>}
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-3">
              <button className={btn} onClick={next}>{position + 1 < queue.length ? t('Nächste Aufgabe') : t('Zur Fehlerliste')}</button>
              <a className={btnGhost + ' no-underline'} href={routeFor(mistake)}>{t('Dazu üben')}</a>
            </div>
          )}
        </section>
      </>
    );
  }

  const heading = topicFilter
    ? topicById(topicFilter)?.title ?? t('Fehlertrainer')
    : chapterFilter
      ? t('Kapitel') + ' ' + (CHAPTER_NAME[chapterFilter] ?? chapterFilter)
      : t('Fehlertrainer');
  return (
    <>
      <a href="#/" className="inline-block py-2 text-sm underline">← {t('Übersicht')}</a>
      <h1 className="mt-2 text-3xl font-bold">{heading}</h1>
      <p className="mt-2 max-w-2xl text-muted">
        {t('Falsche und teilweise richtige Antworten aus Probeklausuren bleiben hier auf diesem Gerät. Die Aufgaben sind nach Thema sortiert; zwei vollständig richtige Wiederholungen nehmen sie aus dem aktiven Stapel.')}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold">{t('Noch offene Fehler')}: {filteredRows.length}</span>
        {filteredRows.length > 0 && <button className={btn} onClick={() => start(filteredRows)}>{t('Nur Fehler üben')}</button>}
        {(topicFilter || chapterFilter) && <a className="text-sm underline" href="#/fehler">{t('Alle Themen')}</a>}
      </div>
      {filteredRows.length === 0 ? (
        <section className="mt-5 rounded-card border border-line bg-surface p-5">
          <h2 className="font-bold">{t('Keine offenen Fehler')}</h2>
          <p className="mt-2 text-sm text-muted">
            {activeMistakes.length === 0
              ? t('Nach deiner nächsten Probeklausur erscheinen falsche und teilweise richtige Aufgaben hier.')
              : t('In diesem Thema sind gerade keine offenen Fehler.')}
          </p>
          <a href="#/pruefung" className="mt-3 inline-block text-sm underline">{t('Probeklausur starten')} →</a>
        </section>
      ) : (
        <div className="mt-6 space-y-6">
          {groups.map((group) => (
            <section key={group.key}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
                <h2 className="text-lg font-bold">{group.label}</h2>
                <button className="text-sm font-semibold underline" onClick={() => start(group.rows)}>{t('Nur Fehler üben')}</button>
              </div>
              <ul className="divide-y divide-line">
                {group.rows.map(({ mistake: entry, item }) => (
                  <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="min-w-0 flex-1">
                      <strong className="block">{item ? itemTitle(item) : t('Aufgabe nicht verfügbar')}</strong>
                      <span className="text-sm text-muted">{chapterLabel(entry)} · {entry.streak}/2 {t('richtige Wiederholungen')}</span>
                    </span>
                    <a href={routeFor(entry)} className="text-sm underline">{t('Dazu üben')} →</a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
