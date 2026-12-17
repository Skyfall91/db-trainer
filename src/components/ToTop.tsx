import { useEffect, useState } from 'react';
import { t } from '../i18n';

/** Erscheint, sobald man ein Stück gescrollt hat. */
export function ToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const check = () => setShow(window.scrollY > 400);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);
  if (!show) return null;
  return (
    <button
      type="button"
      aria-label={t('Nach oben')}
      title={t('Nach oben')}
      className="mobile-to-top fixed right-4 z-20 flex h-12 w-12 items-center justify-center rounded-lg bg-brand text-xl font-bold text-brand-contrast shadow-lg print:hidden"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
    >
      ↑
    </button>
  );
}
