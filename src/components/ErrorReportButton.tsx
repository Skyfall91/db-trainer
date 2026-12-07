import { config } from '../config';
import { errorReportContext, errorReportFeedbackHref, errorReportUrl } from '../feedback';
import { t } from '../i18n';
import pkg from '../../package.json';

/** Oeffnet nur einen Entwurf; das Absenden benoetigt eine angemeldete Person und einen zweiten Klick. */
export function ErrorReportButton({ itemId, topic, area }: { itemId?: string; topic?: string; area?: string }) {
  const route = window.location.hash.slice(1).split('?')[0];
  const context = errorReportContext(route, { itemId, topic, area, version: pkg.version });
  const href = errorReportUrl(config.repo, context);
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
      <a
        className="inline-block rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold underline"
        href={href ?? errorReportFeedbackHref(context)}
        target={href ? '_blank' : undefined}
        rel={href ? 'noopener noreferrer' : undefined}
      >
        {t('Fehler melden')}
      </a>
      <span className="text-xs text-muted">{t('Öffentlicher Entwurf; nichts wird automatisch gesendet.')}</span>
    </div>
  );
}
