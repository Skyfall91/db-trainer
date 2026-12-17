import { ToTop } from './ToTop';
import { useEffect, useState, type ReactNode } from 'react';
import { assetUrl, config } from '../config';
import { ConsentBanner } from './ConsentBanner';
import { getLang, LANGS, setLang, t, type Lang } from '../i18n';
const tl = (de: string) => t(de);
import { applyTheme, currentTheme, THEME_LABEL, themes } from '../theme';
import { openMistakes, useProgress } from '../progress';

/** ?embed=1 blendet Kopf- und Fußzeile für eingebettete Seiten aus. */
const embedded = (() => {
  try {
    return new URLSearchParams(location.search).get('embed') === '1';
  } catch {
    return false;
  }
})();

export function Layout({ children }: { children: ReactNode }) {
  const progress = useProgress();
  const [currentHash, setCurrentHash] = useState(() => location.hash || '#/');
  useEffect(() => {
    const update = () => setCurrentHash(location.hash || '#/');
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const mistakeCount = openMistakes(progress).length;
  const light = config.header === 'hell';
  const fg = light ? 'text-ink' : 'text-brand-contrast';
  if (embedded)
    return (
      <>
        <ConsentBanner />
        <main id="main" className="mx-auto w-full max-w-5xl px-4 py-4">
          {children}
        </main>
      </>
    );
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#/"
        onClick={(e) => {
          // Sprunglink ohne Hash-Aenderung (sonst wuerde das Routing zur Startseite springen)
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:p-2 focus:text-ink"
      >
        {t('Zum Inhalt springen')}
      </a>
      <div className="print:hidden">
        <ConsentBanner />
      </div>
      <header className={`print:hidden ${light ? 'border-b border-line bg-surface text-ink' : 'bg-brand text-brand-contrast'}`}>
        <div className="mobile-header-inner mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 md:flex-row md:gap-x-4 md:gap-y-1">
          <a href="#/" className="flex min-w-0 items-center gap-2 no-underline md:gap-3">
            {config.logo && <img src={assetUrl(config.logo)} alt={config.institution || config.appName} className="h-8 max-w-20 shrink-0 object-contain md:h-10 md:max-w-none" />}
            <span className={`min-w-0 truncate text-lg font-bold md:text-xl ${fg}`}>{config.appName}</span>
          </a>
          <nav aria-label={t('Hauptnavigation')} className="primary-nav hidden min-w-0 flex-wrap gap-x-1 text-sm font-semibold md:flex md:gap-x-2">
            <a href="#/fehler" className={fg + ' primary-nav-link inline-block whitespace-nowrap px-2 py-2 no-underline'}>
              {t('Fehler üben')}{mistakeCount > 0 ? ' (' + mistakeCount + ')' : ''}
            </a>
            <a href="#/fortschritt" className={`${fg} primary-nav-link inline-block whitespace-nowrap px-2 py-2 no-underline`}>
              {t('Fortschritt')}
            </a>
            <a href="#/pruefung" className={`${fg} primary-nav-link inline-block whitespace-nowrap px-2 py-2 no-underline`}>
              {t('Probeklausur')}
            </a>
          </nav>
          {(config.languageSwitcher || config.themeSwitcher) && (
            <div className="ml-auto flex w-auto max-w-full flex-wrap items-center justify-end gap-2">
              {config.languageSwitcher && (
                <label className="flex items-center gap-2 text-sm">
                  <span className="sr-only md:not-sr-only">{t('Sprache')}</span>
                  <select
                    className={`min-h-10 max-w-full rounded border bg-transparent px-2 py-1 ${light ? 'border-line text-ink' : 'border-white/40 text-brand-contrast'}`}
                    value={getLang()}
                    onChange={(e) => setLang(e.target.value as Lang)}
                    aria-label={t('Sprache')}
                  >
                    {LANGS.map((l) => (
                      <option key={l} value={l} className="text-black">
                        {l === 'de' ? 'Deutsch' : 'English'}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {config.themeSwitcher && (
                <label className="flex items-center gap-2 text-sm">
                  <span className="sr-only md:not-sr-only">{t('Design')}</span>
                  <select
                    className={`min-h-10 max-w-full rounded border bg-transparent px-2 py-1 ${light ? 'border-line text-ink' : 'border-white/40 text-brand-contrast'}`}
                    defaultValue={currentTheme()}
                    onChange={(e) => applyTheme(e.target.value, true)}
                  >
                    {themes.map((th) => (
                      <option key={th} value={th} className="text-black">
                        {tl(THEME_LABEL[th])}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}
        </div>
      </header>
      <nav className="mobile-quick-nav print:hidden md:hidden" aria-label={t('Schnellnavigation')}>
        {[
          { href: '#/', label: t('Start'), aria: t('Startseite') },
          { href: '#/lernen', label: t('Lernen'), aria: t('Wissensfragen lernen') },
          { href: '#/fehler', label: t('Fehler'), aria: t('Fehler üben') },
          { href: '#/pruefung', label: t('Prüfung'), aria: t('Prüfungsmodus') },
          { href: '#/fortschritt', label: t('Stand'), aria: t('Fortschritt') },
        ].map((item) => {
          const active = item.href === '#/'
            ? currentHash === '#/' || currentHash === '#'
            : item.href === '#/pruefung'
              ? currentHash.startsWith('#/pruefung') || currentHash.startsWith('#/klausur')
              : currentHash.startsWith(item.href);
          return (
            <a key={item.href} href={item.href} aria-label={item.aria} aria-current={active ? 'page' : undefined} className="mobile-nav-link">
              {item.label}
            </a>
          );
        })}
      </nav>
      <main id="main" className="mx-auto min-w-0 w-full max-w-5xl flex-1 px-4 pt-6 pb-6 md:py-8">
        {children}
      </main>
      <footer className="border-t border-line bg-surface text-sm text-muted print:hidden">
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-2 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <span className="max-w-full break-words">{t(config.license)}</span>
          <nav className="flex max-w-full flex-wrap gap-x-4 gap-y-1" aria-label={t('Fußzeile')}>
            {config.footerLinks.filter((l) => !/^#\/(?:dozent|autor)(?:[/?#]|$)/.test(l.href)).map((l) => (
              <a key={l.href} href={l.href} className="inline-block max-w-full break-words py-2 underline">
                {t(l.label)}
              </a>
            ))}
          </nav>
        </div>
      </footer>
      <ToTop />
    </div>
  );
}
