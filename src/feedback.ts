// Feedbackbogen: baut aus den Eingaben einen Text. Es wird nichts automatisch gesendet.

export const RATINGS = [
  ['verstaendlich', 'Die Aufgaben sind verständlich gestellt'],
  ['rueckmeldung', 'Die Rückmeldungen nach dem Prüfen helfen mir weiter'],
  ['bedienung', 'Die Bedienung ist übersichtlich'],
  ['nutzen', 'Der Trainer hilft mir beim Lernen für DBS'],
] as const;

export const AREAS = [
  'Startseite / Allgemein',
  'Modellierung (ER)',
  'Relationenmodell',
  'Normalisierung',
  'SQL-DDL',
  'SQL-DML',
  'Textaufgaben',
  'Praktikum',
  'Prüfungsmodus',
  'Fortschritt',
] as const;

export interface FeedbackInput {
  ratings: Partial<Record<(typeof RATINGS)[number][0], number>>;
  area: string;
  problem: string;
  wish: string;
  liked: string;
  device: string;
  version: string;
}

export interface ErrorReportContext {
  area?: string;
  itemId?: string;
  topic?: string;
  route?: string;
  version: string;
}

/** Kontext fuer einen Fehlerbericht: keine Antworten, Texteingaben oder Geraetedaten. */
export function errorReportContext(route: string, context: Omit<ErrorReportContext, 'route'>): ErrorReportContext {
  const cleanRoute = route.split('?')[0].replace(/^#?/, '').split('/').filter(Boolean).slice(0, 2).join('/');
  return { ...context, route: `/${cleanRoute}` };
}

/** Baut einen nur vorausgefuellten GitHub-Entwurf. Es wird keine Anfrage abgesendet. */
export function errorReportUrl(repo: string, context: ErrorReportContext): string | null {
  const target = repo.trim();
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(target)) return null;
  const lines = [
    'Bitte beschreibe den Fehler und was du erwartet hast.',
    '',
    'Automatischer Kontext (ohne Antwortdaten):',
    `- Version: ${context.version}`,
    `- Bereich: ${context.area || context.route || '–'}`,
    ...(context.itemId ? [`- Aufgabenkennung: ${context.itemId}`] : []),
    ...(context.topic ? [`- Thema: ${context.topic}`] : []),
    '',
    'Bitte keine persönlichen Daten oder eigenen Antworten ergänzen.',
  ];
  const params = new URLSearchParams({ title: 'Fehler im Prüfungstrainer', body: lines.join('\n') });
  return `https://github.com/${target}/issues/new?${params.toString()}`;
}

/** Fallback fuer eine Feedbackseite ohne konfiguriertes GitHub-Repository. */
export function errorReportFeedbackHref(context: ErrorReportContext): string {
  const problem = [
    'Fehler melden',
    `Bereich: ${context.area || context.route || '–'}`,
    ...(context.itemId ? [`Aufgabenkennung: ${context.itemId}`] : []),
    ...(context.topic ? [`Thema: ${context.topic}`] : []),
    `Version: ${context.version}`,
  ].join('\n');
  const params = new URLSearchParams({ problem });
  return `#/feedback?${params.toString()}`;
}

export function feedbackText(f: FeedbackInput): string {
  const lines: string[] = ['Feedback zum DBS-Prüfungstrainer', ''];
  const rated = RATINGS.filter(([k]) => f.ratings[k]);
  if (rated.length) {
    lines.push('Bewertung (1 = trifft nicht zu, 5 = trifft voll zu):');
    for (const [k, label] of rated) lines.push(`- ${label}: ${f.ratings[k]}/5`);
    lines.push('');
  }
  if (f.area) lines.push(`Bereich: ${f.area}`, '');
  if (f.problem.trim()) lines.push('Was hat nicht funktioniert oder war unklar?', f.problem.trim(), '');
  if (f.wish.trim()) lines.push('Was fehlt oder sollte besser werden?', f.wish.trim(), '');
  if (f.liked.trim()) lines.push('Was gefällt mir?', f.liked.trim(), '');
  lines.push(`Gerät: ${f.device || 'keine Angabe'} · Version ${f.version}`);
  return lines.join('\n');
}

export const hasContent = (f: FeedbackInput) =>
  Object.keys(f.ratings).length > 0 || !!(f.problem.trim() || f.wish.trim() || f.liked.trim());

export function issueUrl(repo: string, f: FeedbackInput): string {
  const title = f.area ? `Feedback: ${f.area}` : 'Feedback';
  return `https://github.com/${repo}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(feedbackText(f))}`;
}

export const mailUrl = (to: string, f: FeedbackInput) =>
  `mailto:${to}?subject=${encodeURIComponent('Feedback DBS-Prüfungstrainer')}&body=${encodeURIComponent(feedbackText(f))}`;

/** Schickt den Bogen an den Sammelserver (config.analyticsUrl). Wirft bei Fehlern. */
export async function sendFeedback(baseUrl: string, f: FeedbackInput): Promise<void> {
  const { ratings, area, problem, wish, liked, device, version } = f;
  // text/plain vermeidet eine CORS-Vorabanfrage; der Server liest den Text als JSON
  const res = await fetch(`${baseUrl}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ ratings, area, problem, wish, liked, device, version }),
  });
  if (!res.ok) throw new Error(String(res.status));
}
