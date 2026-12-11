import { loadArchive } from '../examArchive';

export function PastExams() {
  const list = loadArchive().reverse();
  if (!list.length) return null;
  return (
    <section className="mt-6 max-w-2xl rounded-card border border-line bg-surface p-5">
      <h2 className="font-bold">Vergangene Klausuren</h2>
      <ul className="mt-2">
        {list.map(({ id, state, results }) => {
          const all = Object.values(results);
          const got = all.reduce((s, r) => s + r.points, 0);
          const max = all.reduce((s, r) => s + r.max, 0);
          return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-2 text-sm">
              <span>
                {new Date(state.submittedAt!).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })} · {got.toLocaleString('de-DE')} / {max} P. (
                {max ? Math.round((100 * got) / max) : 0} %)
              </span>
              <a href={`#/klausur/${id}`} className="underline">
                Ansehen
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
