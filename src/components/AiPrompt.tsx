import { useState } from 'react';

// Der Text kommt aus der angezeigten Auswertung, so passt er zu jeder Aufgabenart.
const build = () =>
  [
    'Ich lerne für Datenbanksysteme. Diese Aufgaben hatte ich nicht ganz richtig.',
    'Erkläre mir jede kurz und einfach: warum die richtige Antwort stimmt und wo mein Denkfehler lag. Falls eine vorgegebene Lösung falsch ist, sag es.',
    'Hinweis zum Format: "richtig/falsch beantwortet" neben einer Option heißt, ich habe sie angekreuzt; "fehlt" heißt, sie ist richtig, aber nicht angekreuzt.',
    ...[...document.querySelectorAll<HTMLElement>('article[data-wrong]')].map((a) => {
      const copy = a.innerText.split('\n').filter((l) => !/^(Fehler melden|Dazu üben|Öffentlicher Entwurf)/.test(l.trim()));
      return `\n${copy.join('\n').replace(/\n{2,}/g, '\n')}`;
    }),
  ].join('\n');

export function AiPrompt() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Kopiert.');
    } catch {
      setStatus('Kopieren ging nicht. Bitte den Text markieren und selbst kopieren.');
    }
  };
  return (
    <details className="mt-6 rounded-card border border-line bg-surface p-5" onToggle={(e) => e.currentTarget.open && setText(build())}>
      <summary className="cursor-pointer font-bold">Fehler von einer KI erklären lassen</summary>
      <p className="mt-2 text-sm text-muted">Text kopieren und in einen KI-Chat einfügen. Es wird nichts automatisch gesendet.</p>
      <textarea
        readOnly
        rows={10}
        aria-label="Prompt für die KI"
        className="mt-3 w-full rounded-lg border border-line bg-bg p-2 font-mono text-sm"
        value={text}
        onFocus={(e) => e.target.select()}
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast" onClick={copy}>
          Prompt kopieren
        </button>
        <span role="status" className="text-sm text-muted">{status}</span>
      </div>
    </details>
  );
}
