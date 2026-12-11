'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

/** Short confirmations float near where she is working and fade by themselves; problems stay until she acts. */
export function DashboardToasts({ notice, clearNotice, error, clearError, reload, signOut }: {
  notice: string;
  clearNotice: () => void;
  error: string;
  clearError: () => void;
  reload: () => void;
  signOut: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="dashboard-toasts">
      <div role="alert">
        {error && (
          <Toast key={error} tone="error" onDone={clearError} label={t('Dismiss', 'إخفاء')}>
            <span>{error}</span>
            <button onClick={reload}>{t('Reload', 'إعادة تحميل')}</button>
            <button onClick={signOut}>{t('Sign in again', 'الدخول مجدداً')}</button>
          </Toast>
        )}
      </div>
      <div role="status">
        {notice && (
          <Toast key={notice} tone="notice" onDone={clearNotice} label={t('Dismiss', 'إخفاء')} seconds={Math.min(8, 4 + notice.length / 25)}>
            <Check size={16} aria-hidden="true" />
            <span>{notice}</span>
          </Toast>
        )}
      </div>
    </div>
  );
}

export function Toast({ tone, onDone, label, seconds, children }: {
  tone: 'notice' | 'error';
  onDone: () => void;
  label: string;
  seconds?: number;
  children: ReactNode;
}) {
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(0), gone = useRef(0), done = useRef(onDone);
  done.current = onDone;
  const hide = () => {
    setLeaving(true);
    gone.current = window.setTimeout(() => done.current(), 260);
  };
  const wait = () => { if (seconds) timer.current = window.setTimeout(hide, seconds * 1000); };
  const hold = () => clearTimeout(timer.current);
  useEffect(() => {
    wait();
    return () => { clearTimeout(timer.current); clearTimeout(gone.current); };
  }, []); // Once per message: each toast is keyed by its text.
  return (
    <div className={`dashboard-toast ${tone}`} data-leaving={leaving || undefined}
      onMouseEnter={hold} onMouseLeave={wait} onFocus={hold} onBlur={wait}>
      {children}
      <button className="toast-close" onClick={hide} aria-label={label}><X size={15} /></button>
    </div>
  );
}
